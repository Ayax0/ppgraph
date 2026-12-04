// Encryption at rest for the token store.
//
// What is protected and what is not: the OS keystore hands the key to any process running as this
// user, exactly as DPAPI does. So this does not defend against code running as you. What it does
// defend against is the file leaving the machine — a copy, a backup, a synced folder, a stray
// archive — because the key never travels with it.
//
// The key lives in the keystore and the DATA lives in the file, rather than the tokens living in
// the keystore directly, because the platforms cap a credential hard: Windows refuses anything
// over 2560 bytes (measured: 1024 characters stored, 2048 refused), while one refresh token is
// already ~1400. A 32-byte key fits everywhere; an account list never would.
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import path from 'node:path';

const SERVICE = 'ppgraph';
const ALGORITHM = 'aes-256-gcm';

/**
 * One key per store location, not one per machine: `PPGRAPH_HOME` can point two installs at two
 * stores, and a `--logout` in one must not make the other unreadable.
 *
 * Normalised first, because the scope is a path and a path has spellings. `C:\x\tokens.json`,
 * `C:/x/tokens.json` and `C:\X\tokens.json` are one file but three strings, and three strings would
 * be three keys — which surfaces as a store that will not open and a sign-in that will not stick.
 */
function accountFor(scope: string): string {
  const resolved = path.resolve(scope);
  const normalised = process.platform === 'win32' ? resolved.toLowerCase() : resolved;
  return `token-store-key.${createHash('sha256').update(normalised).digest('hex').slice(0, 16)}`;
}

/** Set to keep an unencrypted store on a host with no keystore. Opt-in, never a silent fallback. */
export const PLAINTEXT_ENV = 'PPGRAPH_ALLOW_PLAINTEXT_TOKENS';

/** Set to ignore the OS keystore entirely, as if this host had none. */
export const NO_KEYSTORE_ENV = 'PPGRAPH_NO_KEYSTORE';

export interface Sealed {
  iv: string;
  tag: string;
  data: string;
}

interface KeyringEntry {
  getPassword(): string | null;
  setPassword(password: string): void;
  deletePassword(): boolean;
}

type KeyringModule = { Entry: new (service: string, account: string) => KeyringEntry };

/**
 * Only keys read back from the keystore. A miss is never remembered: a keyring that was locked a
 * minute ago may be open now, and a long-running MCP server must notice without a restart.
 */
const keys = new Map<string, Buffer>();

let binding: KeyringModule | undefined;

/**
 * Loaded lazily and optionally: the package ships prebuilt binaries per platform, so an
 * unsupported one has no binary at all rather than a broken install. A miss is not an error here
 * — it decides policy one level up.
 *
 * Deliberately `require` rather than `import()`: the binding is CommonJS, and loading it
 * synchronously keeps the token store synchronous, which is the difference between touching two
 * functions and rewriting every caller of them.
 */
function keyring(account: string): KeyringEntry | null {
  // The no-keystore path is the one that runs on CI and headless Linux, where it cannot be
  // exercised from a machine that has one. This makes it reachable — and doubles as the opt-out
  // for anyone who would rather not have a credential in their keystore at all.
  if (process.env[NO_KEYSTORE_ENV] === '1') return null;
  try {
    binding ??= createRequire(import.meta.url)('@napi-rs/keyring') as KeyringModule;
    return new binding.Entry(SERVICE, account);
  } catch {
    return null;
  }
}

/**
 * The token store cannot be opened or saved right now, and nothing was changed: no keystore
 * answered (none on this host, or it is locked), or the disk refused. Not the same as "no sign-in":
 * that one is answered by signing in, this one by unlocking the keyring.
 */
export class StoreUnusable extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StoreUnusable';
  }
}

const NO_KEYSTORE = 'no OS keystore answered (none on this host, or it is locked)';

/** One keystore call. No keystore, a locked one, a service that went away: all the same answer. */
function withKeyring<T>(account: string, call: (entry: KeyringEntry) => T): T {
  const entry = keyring(account);
  try {
    if (entry) return call(entry);
  } catch { /* falls through to the one error a caller can act on */ }
  throw new StoreUnusable(NO_KEYSTORE);
}

/**
 * The key this store is sealed with, as the keystore holds it; `undefined` when it holds none.
 * Never creates one: a reader that missed the key and minted a new one would replace it, and lock
 * every process out of the store.
 *
 * `fresh` asks the keystore again instead of trusting the copy in memory: another process may have
 * signed out of everything, which drops the key, and started over with a new one.
 */
export function storeKey(scope: string, fresh = false): Buffer | undefined {
  const account = accountFor(scope);
  const cached = keys.get(account);
  if (cached && !fresh) return cached;

  const key = Buffer.from(withKeyring(account, (entry) => entry.getPassword()) ?? '', 'base64');
  if (key.length !== 32) return undefined;
  keys.set(account, key);
  return key;
}

/**
 * A new key, for a write to a store that has none. Never one derived from machine identifiers: that
 * would be re-derivable by anyone holding the file.
 *
 * Not cached: the next read has to get it back from the keystore, so a keystore that accepted it
 * but did not keep it shows up as a store that does not open, not as a key only this process had.
 */
export function createStoreKey(scope: string): Buffer {
  const key = randomBytes(32);
  withKeyring(accountFor(scope), (entry) => entry.setPassword(key.toString('base64')));
  return key;
}

/** Forget the key, so the next store write starts a fresh one. Part of signing out completely. */
export function dropStoreKey(scope: string): void {
  const account = accountFor(scope);
  keys.delete(account);
  try {
    keyring(account)?.deletePassword();
  } catch { /* nothing stored, or the keystore went away — either way there is no key left to us */ }
}

export function seal(plaintext: string, key: Buffer): Sealed {
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const data = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return { iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), data: data.toString('base64') };
}

/** `null` for anything that does not decrypt — a rotated key, a truncated file, a tampered tag. */
export function unseal(sealed: Sealed, key: Buffer): string | null {
  try {
    const decipher = createDecipheriv(ALGORITHM, key, Buffer.from(sealed.iv, 'base64'));
    decipher.setAuthTag(Buffer.from(sealed.tag, 'base64'));
    return Buffer.concat([decipher.update(Buffer.from(sealed.data, 'base64')), decipher.final()]).toString('utf8');
  } catch {
    return null;
  }
}

export const plaintextAllowed = (): boolean => process.env[PLAINTEXT_ENV] === '1';
