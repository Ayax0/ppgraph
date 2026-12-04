// The Claude Code plugin in `plugin/` pins the MCP server to the npm release its skill was written
// for. A release that bumps package.json alone would leave plugin users on the old server, and a
// plugin version that does not change is never offered as an update.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));

const { version } = read('package.json');

test('the plugin carries the package version', () => {
  assert.equal(read('plugin/.claude-plugin/plugin.json').version, version);
});

test('the plugin starts the MCP server of the same release', () => {
  const { args } = read('plugin/.mcp.json').mcpServers.ppgraph;
  assert.ok(args.includes(`ppgraph@${version}`), `expected ppgraph@${version} in ${JSON.stringify(args)}`);
});
