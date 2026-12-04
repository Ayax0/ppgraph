// `ppgraph auth import | status | remove`: how a sign-in broker hands ppgraph a sign-in and checks or
// takes it back. These commands are the contract; tokens.json and its format stay private.
//
// Written for a program, not a person: JSON on stdout, one reason on stderr, and the exit code is
// the answer. A refresh token arrives on stdin only and never leaves in any output.
import { text } from 'node:stream/consumers';
import { parseArgs } from 'node:util';
import {
  CLIENT, configureAuth, findSignIn, importSignIn, isGuid, refreshSignIn, removeSignIns, StoreUnusable,
} from './platform/auth.js';
import { RESOURCE } from './platform/http.js';

const EXIT = { ok: 0, failed: 1, notSignedIn: 2, storeUnusable: 3 } as const;

const USAGE = `
ppgraph auth — hand ppgraph a sign-in made elsewhere, check it, take it back.

  ppgraph auth import                                   < sign-in.json
  ppgraph auth status --tenant <id|domain> --client-id <guid> [--refresh [--resource <url>]]
  ppgraph auth remove --tenant <id|domain> --client-id <guid> [--oid <guid>]

import reads one JSON object from stdin:
  { "tenantId", "clientId", "oid": GUIDs, "upn", "refreshToken": strings, "aliases"?: strings }

--refresh redeems the stored refresh token once, silently. --resource defaults to Power Automate for
the Azure CLI client; any other client needs it, a SharePoint one its host.

Exit codes: 0 done / signed in · 1 failed · 2 not signed in · 3 token store not usable
`;

export async function runAuth(argv: readonly string[]): Promise<number> {
  const [command, ...rest] = argv;
  if (!command || argv.includes('--help') || argv.includes('-h')) {
    (command ? process.stdout : process.stderr).write(USAGE);
    return command ? EXIT.ok : EXIT.failed;
  }
  // A rotated token that could not be saved is worth a line; nothing else here notices.
  configureAuth({ notice: (message) => { fail(command, message); } });
  try {
    switch (command) {
      case 'import': return await runImport(rest);
      case 'status': return await runStatus(rest);
      case 'remove': return runRemove(rest);
      default: throw new Error(`unknown command "${command}". Run ppgraph auth --help`);
    }
  } catch (error) {
    fail(command, error instanceof Error ? error.message : String(error));
    return error instanceof StoreUnusable ? EXIT.storeUnusable : EXIT.failed;
  }
}

async function runImport(argv: string[]): Promise<number> {
  parseArgs({ args: argv, options: {} });
  if (process.stdin.isTTY) throw new Error('pipe the sign-in to stdin as one JSON object');
  let input: unknown;
  try {
    input = JSON.parse(await text(process.stdin));
  } catch {
    // Not the parser's message: it quotes the input, and the input holds a refresh token.
    throw new Error('stdin is not valid JSON');
  }
  print({ signedIn: true, ...importSignIn(input) });
  return EXIT.ok;
}

async function runStatus(argv: string[]): Promise<number> {
  const { values } = parseArgs({
    args: argv,
    options: {
      tenant: { type: 'string' },
      'client-id': { type: 'string' },
      refresh: { type: 'boolean' },
      resource: { type: 'string' },
    },
  });
  const query = target(values);
  if (values.resource && !values.refresh) throw new Error('--resource only applies with --refresh');
  const resource = values.refresh ? resourceFor(query.clientId, values.resource) : undefined;

  const stored = findSignIn(query);
  if (!stored) {
    print({ signedIn: false });
    return EXIT.notSignedIn;
  }
  if (!resource) {
    print({ signedIn: true, ...stored });
    return EXIT.ok;
  }

  // Pinned to the user just found: another user of the same tenant and client must not stand in.
  const pinned = { ...query, oid: stored.oid };
  const refresh = { ...(await refreshSignIn(pinned, resource)), resource };
  // Read again: a success stored the rotated token, invalid_grant removed it, anything else left it.
  const after = findSignIn(pinned);
  print(after ? { signedIn: true, ...after, refresh } : { signedIn: false, refresh });
  if (!after) return EXIT.notSignedIn;
  if (refresh.ok) return EXIT.ok;
  fail('status', `the refresh failed, the sign-in is kept: ${refresh.error}`);
  return EXIT.failed;
}

function runRemove(argv: string[]): number {
  const { values } = parseArgs({
    args: argv,
    options: {
      tenant: { type: 'string' },
      'client-id': { type: 'string' },
      oid: { type: 'string' },
    },
  });
  if (values.oid !== undefined && !isGuid(values.oid)) throw new Error('--oid must be a GUID');
  print({ removed: removeSignIns({ ...target(values), oid: values.oid }) });
  return EXIT.ok;
}

function target(values: { 'tenant'?: string; 'client-id'?: string }): { tenant: string; clientId: string } {
  const tenant = values['tenant'];
  const clientId = values['client-id'];
  if (!tenant) throw new Error('--tenant <id|domain> is required');
  if (!clientId || !isGuid(clientId)) throw new Error('--client-id <guid> is required');
  return { tenant, clientId };
}

/**
 * A default only where it is known to be right. A resource the client holds no consent for is
 * answered with invalid_grant, and that removes the stored token — a guess here could sign the
 * broker out.
 */
function resourceFor(clientId: string, given?: string): string {
  if (given) {
    if (!isHttps(given)) throw new Error('--resource must be an https URL');
    return given;
  }
  if (clientId.toLowerCase() === CLIENT.primary.id) return RESOURCE.flow;
  throw new Error('--refresh needs --resource <url> for this client; for SharePoint its host, e.g. https://contoso.sharepoint.com');
}

function isHttps(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

function print(value: unknown): void {
  process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
}

function fail(command: string, message: string): void {
  process.stderr.write(`ppgraph auth ${command}: ${message}\n`);
}
