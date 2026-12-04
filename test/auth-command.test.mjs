// `ppgraph auth`: the contract a sign-in broker is built against.
//
// Every test works in its own throwaway PPGRAPH_HOME, and the store key is scoped to the store path,
// so nothing here can reach a real sign-in. Nothing signs in anywhere either: the refresh tokens are
// made up, and the token endpoint is replaced — in this process through `fetch`, in a child through
// a preload — which is the one edge these tests may not cross.
//
// `pnpm test` runs one file at a time because of this one: Windows' Credential Manager loses
// credentials that several processes write at once, and an import then rightly fails to read back.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const auth = await import('../dist/platform/auth.js');
const { storeKey, dropStoreKey, NO_KEYSTORE_ENV, PLAINTEXT_ENV } = await import('../dist/platform/secret.js');
const { RESOURCE } = await import('../dist/platform/http.js');

const PRIMARY = auth.CLIENT.primary.id;
const SHAREPOINT = auth.CLIENT.sharePoint.id;

// A test that goes wrong must fail, not open a browser. Plaintext is allowed so the tests that are not
// about the keystore run on a host without one too; a host with one still seals.
process.env[auth.NO_INTERACTIVE_ENV] = '1';
process.env['PPGRAPH_NO_BROWSER'] = '1';
process.env[PLAINTEXT_ENV] = '1';

const HAS_KEYSTORE = (() => {
  try {
    storeKey(path.join(os.tmpdir(), `ppgraph-probe-${randomUUID()}`, 'tokens.json'));
    return true;
  } catch {
    return false;
  }
})();
const needsKeystore = { skip: !HAS_KEYSTORE && 'no OS keystore on this host' };

/** A fresh store for one test, in this process and in every child it starts. */
function home(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ppgraph-broker-'));
  const file = path.join(dir, 'tokens.json');
  process.env['PPGRAPH_HOME'] = dir;
  t.after(() => {
    dropStoreKey(file);
    fs.rmSync(dir, { recursive: true, force: true });
  });
  return file;
}

/** `ppgraph auth …` the way the broker runs it: another process. */
function ppgraph(args, { input, env, preload = [] } = {}) {
  const run = spawnSync(process.execPath, [...preload, path.join(dist, 'bin.js'), 'auth', ...args], {
    input, encoding: 'utf8', env: { ...process.env, ...env },
  });
  return { status: run.status, stdout: run.stdout, stderr: run.stderr, json: () => JSON.parse(run.stdout) };
}

/** The same, without waiting — for several at once. */
function ppgraphAsync(args, input) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(dist, 'bin.js'), 'auth', ...args], { env: process.env });
    let stderr = '';
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('close', (status) => resolve({ status, stderr }));
    child.stdin.end(input);
  });
}

const signIn = (fields = {}) => ({
  tenantId: randomUUID(),
  clientId: PRIMARY,
  oid: randomUUID(),
  upn: 'maker@contoso.example',
  refreshToken: `rt.${randomUUID()}`,
  ...fields,
});

const importing = (entry, env) => ppgraph(['import'], { input: JSON.stringify(entry), env });
const status = (entry, env) => ppgraph(['status', '--tenant', entry.tenantId, '--client-id', entry.clientId], { env });

/** The token endpoint in this process. Returns what was sent to it. */
function tokenEndpoint(t, answer) {
  const real = globalThis.fetch;
  const sent = [];
  globalThis.fetch = async (url, init) => {
    const body = new URLSearchParams(init.body);
    sent.push({ url: String(url), body });
    const [code, json] = answer(body);
    return new Response(JSON.stringify(json), { status: code });
  };
  t.after(() => { globalThis.fetch = real; });
  return sent;
}

/** The token endpoint in a child, answering whatever FAKE_TOKEN_STATUS and FAKE_TOKEN_BODY say. */
const FAKE_ENDPOINT = `data:text/javascript,${encodeURIComponent(
  'globalThis.fetch = async () => new Response(process.env.FAKE_TOKEN_BODY, { status: Number(process.env.FAKE_TOKEN_STATUS) });',
)}`;

const refreshing = (entry, code, body) => ppgraph(
  ['status', '--tenant', entry.tenantId, '--client-id', entry.clientId, '--refresh'],
  { preload: ['--import', FAKE_ENDPOINT], env: { FAKE_TOKEN_STATUS: String(code), FAKE_TOKEN_BODY: JSON.stringify(body) } },
);

test('an imported sign-in is what the next run uses, silently', async (t) => {
  home(t);
  const entry = signIn({ aliases: ['Contoso.example'] });
  const imported = importing(entry);
  assert.equal(imported.status, 0, imported.stderr);
  assert.deepEqual(Object.keys(imported.json()), ['signedIn', 'tenantId', 'clientId', 'oid', 'upn', 'obtainedAt']);
  assert.ok(!`${imported.stdout}${imported.stderr}`.includes(entry.refreshToken), 'the token is never printed');

  const sent = tokenEndpoint(t, () => [200, { access_token: 'at', expires_in: 3600, refresh_token: 'rt.rotated' }]);
  // By the alias, as a run given `--tenant contoso.example` asks.
  assert.equal(await auth.getToken(RESOURCE.flow, 'contoso.example'), 'at', auth.tokenError(RESOURCE.flow));
  assert.equal(sent[0].body.get('grant_type'), 'refresh_token');
  assert.equal(sent[0].body.get('refresh_token'), entry.refreshToken);
  assert.equal(sent[0].body.get('client_id'), PRIMARY);

  // The rotated token replaced the imported one instead of landing next to it.
  await auth.getToken(RESOURCE.powerapps, 'contoso.example');
  assert.equal(sent[1].body.get('refresh_token'), 'rt.rotated');
});

test('importing the same sign-in again replaces it and keeps every alias', (t) => {
  home(t);
  const entry = signIn({ aliases: ['contoso.example'] });
  assert.equal(importing(entry).status, 0);
  assert.equal(importing({ ...entry, aliases: ['contoso.onmicrosoft.example'] }).status, 0);

  const byOldAlias = ppgraph(['status', '--tenant', 'contoso.example', '--client-id', PRIMARY]);
  assert.equal(byOldAlias.status, 0, 'the first alias still finds it');
  const removed = ppgraph(['remove', '--tenant', 'contoso.onmicrosoft.example', '--client-id', PRIMARY]);
  assert.equal(removed.json().removed.length, 1, 'one entry, not two');
});

test('imports at the same time all land', async (t) => {
  home(t);
  const tenantId = randomUUID();
  const entries = [PRIMARY, SHAREPOINT, randomUUID(), randomUUID()].map((clientId) => signIn({ tenantId, clientId }));
  const runs = await Promise.all(entries.map((entry) => ppgraphAsync(['import'], JSON.stringify(entry))));
  for (const run of runs) assert.equal(run.status, 0, run.stderr);
  for (const entry of entries) assert.equal(status(entry).status, 0, `${entry.clientId} was kept`);
});

test('a locked keystore leaves the store exactly as it was, and says so', needsKeystore, (t) => {
  const file = home(t);
  const first = signIn();
  assert.equal(importing(first).status, 0);
  const before = fs.readFileSync(file);
  const locked = { [NO_KEYSTORE_ENV]: '1' };

  for (const run of [
    importing(signIn({ tenantId: first.tenantId }), locked),
    ppgraph(['remove', '--tenant', first.tenantId, '--client-id', PRIMARY], { env: locked }),
    status(first, locked),
  ]) {
    assert.equal(run.status, 3, run.stderr);
    assert.match(run.stderr, /keystore/);
  }
  assert.deepEqual(fs.readFileSync(file), before, 'neither rewritten nor removed');
  assert.equal(status(first).status, 0, 'and the sign-in is there once the keystore answers');
});

test('without a keystore, an import stores nothing in the clear', (t) => {
  const file = home(t);
  const run = importing(signIn(), { [NO_KEYSTORE_ENV]: '1', [PLAINTEXT_ENV]: '' });
  assert.equal(run.status, 3);
  assert.match(run.stderr, new RegExp(PLAINTEXT_ENV));
  assert.equal(fs.existsSync(file), false);
});

test('remove takes only what matches: one client, one user', (t) => {
  home(t);
  const tenantId = randomUUID();
  const oid = randomUUID();
  const primary = signIn({ tenantId, oid });
  const sharePoint = signIn({ tenantId, oid, clientId: SHAREPOINT });
  const colleague = signIn({ tenantId, clientId: SHAREPOINT, upn: 'colleague@contoso.example' });
  const elsewhere = signIn();
  for (const entry of [primary, sharePoint, colleague, elsewhere]) assert.equal(importing(entry).status, 0);

  const removed = ppgraph(['remove', '--tenant', tenantId, '--client-id', PRIMARY]);
  assert.equal(removed.status, 0, removed.stderr);
  assert.deepEqual(removed.json().removed.map((entry) => entry.clientId), [PRIMARY]);
  assert.equal(status(primary).status, 2);
  assert.equal(status(sharePoint).status, 0, 'the other client stays');
  assert.equal(status(elsewhere).status, 0, 'and so does the other tenant');

  const one = ppgraph(['remove', '--tenant', tenantId, '--client-id', SHAREPOINT, '--oid', colleague.oid]);
  assert.deepEqual(one.json().removed.map((entry) => entry.upn), ['colleague@contoso.example']);
  assert.equal(status(sharePoint).json().oid, oid, '--oid narrows it to one user');

  const nothing = ppgraph(['remove', '--tenant', tenantId, '--client-id', PRIMARY]);
  assert.equal(nothing.status, 0, 'nothing left to remove is not an error');
  assert.deepEqual(nothing.json().removed, []);
});

test('a running process reads a store another process started over with a new key', needsKeystore, (t) => {
  const file = home(t);
  const query = (entry) => ({ tenant: entry.tenantId, clientId: PRIMARY });
  const first = signIn();
  assert.equal(importing(first).status, 0);
  assert.equal(auth.findSignIn(query(first))?.upn, first.upn);
  const firstKey = storeKey(file);

  // The broker signs out of everything, which drops the key, and imports under a new one.
  assert.equal(ppgraph(['remove', '--tenant', first.tenantId, '--client-id', PRIMARY]).status, 0);
  const second = signIn({ tenantId: first.tenantId, upn: 'second@contoso.example' });
  assert.equal(importing(second).status, 0);

  assert.equal(auth.findSignIn(query(second))?.upn, 'second@contoso.example');
  assert.notDeepEqual(storeKey(file), firstKey, 'the premise: the key did change');
});

test('a keystore that did not answer is asked again, not written off', needsKeystore, (t) => {
  home(t);
  const entry = signIn();
  assert.equal(importing(entry).status, 0);
  const query = { tenant: entry.tenantId, clientId: PRIMARY };

  process.env[NO_KEYSTORE_ENV] = '1';
  try {
    assert.throws(() => auth.findSignIn(query), { name: 'StoreUnusable' });
  } finally {
    delete process.env[NO_KEYSTORE_ENV];
  }
  assert.equal(auth.findSignIn(query)?.upn, entry.upn);
});

test('status --refresh: only a rejected grant costs the sign-in', (t) => {
  home(t);
  const entry = signIn();
  assert.equal(importing(entry).status, 0);

  const offline = refreshing(entry, 503, { error: 'temporarily_unavailable' });
  assert.equal(offline.status, 1, 'failed, and said so');
  assert.equal(offline.json().signedIn, true, 'but a bad day keeps the token');
  assert.equal(offline.json().refresh.ok, false);

  const fine = refreshing(entry, 200, { access_token: 'at', expires_in: 3600, refresh_token: 'rt.rotated' });
  assert.equal(fine.status, 0, fine.stderr);
  assert.deepEqual(fine.json().refresh, { ok: true, resource: RESOURCE.flow });
  assert.ok(!fine.stdout.includes('rt.rotated'));

  const expired = refreshing(entry, 400, { error: 'invalid_grant', error_description: 'AADSTS700082: expired' });
  assert.equal(expired.status, 2);
  assert.equal(expired.json().signedIn, false);
  assert.equal(status(entry).status, 2, 'removed from the store, not only reported');
});

test('status --refresh reports on the user it refreshed, not on another of the same tenant', (t) => {
  home(t);
  const alice = signIn({ upn: 'alice@contoso.example' });
  const bob = signIn({ tenantId: alice.tenantId, upn: 'bob@contoso.example' });
  assert.equal(importing(alice).status, 0);
  assert.equal(importing(bob).status, 0);

  const expired = refreshing(bob, 400, { error: 'invalid_grant' });
  assert.equal(expired.status, 2, expired.stderr);
  assert.equal(expired.json().signedIn, false);
  assert.equal(status(alice).json().upn, 'alice@contoso.example', 'alice is untouched');
});

test('without --resource, only the Azure CLI client is refreshed: a guess could cost the token', (t) => {
  home(t);
  const entry = signIn({ clientId: SHAREPOINT });
  assert.equal(importing(entry).status, 0);
  const run = refreshing(entry, 400, { error: 'invalid_grant' });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /--resource/);
  assert.equal(status(entry).status, 0);
});

test('an import is refused whole, and the refusal does not repeat the token', (t) => {
  const file = home(t);
  for (const input of [
    JSON.stringify({ ...signIn(), tenantId: 'contoso.example' }),
    JSON.stringify({ ...signIn(), refresh_token: 'rt.typo' }),
    JSON.stringify({ ...signIn(), aliases: 'contoso.example' }),
    '{ "refreshToken": "rt.truncated',
  ]) {
    const run = ppgraph(['import'], { input });
    assert.equal(run.status, 1, input);
    assert.ok(!run.stderr.includes('rt.'), run.stderr);
  }
  assert.equal(fs.existsSync(file), false);
});

test(`${auth.NO_INTERACTIVE_ENV}: a missing sign-in fails with a pointer, never a browser`, { timeout: 10_000 }, async (t) => {
  home(t);
  const sent = tokenEndpoint(t, () => [500, {}]);
  assert.equal(await auth.getToken(RESOURCE.flow, randomUUID()), null);
  assert.match(auth.tokenError(RESOURCE.flow), /sign-in page/);
  assert.equal(sent.length, 0, 'not even a device code was asked for');
});
