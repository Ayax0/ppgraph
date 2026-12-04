// The human-facing half: one self-contained HTML file — no CDN, nothing loaded at read time, just
// open it. The viewer (viewer/) is built once into a single page, dist/viewer/index.html, with every
// script, style and font inlined; a report only fills that page with its data.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Translator } from '../i18n/index.js';
import type { Branding, Graph } from '../types.js';

const here = path.dirname(fileURLToPath(import.meta.url));

/**
 * dist/render/html.js → dist/viewer/index.html; in the published package the first candidate is
 * the only one ever taken. Under `pnpm dev` this module is still src/render/html.ts, so the built
 * viewer is picked up from dist/ as a second try.
 */
const templates = [
  path.join(here, '..', 'viewer', 'index.html'),
  path.join(here, '..', '..', 'dist', 'viewer', 'index.html'),
];

/** Left in the viewer's index.html for exactly this; the viewer's dev server fills it the same way. */
const PAYLOAD_MARKER = '<!--ppgraph:payload-->';

function readTemplate(): string {
  const file = templates.find((candidate) => fs.existsSync(candidate));
  if (file === undefined) {
    throw new Error(`The viewer is missing (${templates[0]}). Has "pnpm build" been run?`);
  }
  return fs.readFileSync(file, 'utf8');
}

/**
 * JSON that is safe inside a <script> element. Escaping every `<` rather than only `</` also rules
 * out `<!--` and `<script`, which put the HTML parser into a state where `</script>` no longer
 * ends the element.
 */
const embed = (value: unknown): string => JSON.stringify(value).replace(/</g, '\\u003c');

export function renderHtml(graph: Graph, t: Translator, brand: Branding = {}): string {
  const environment = graph.environment.name ?? graph.environment.environmentId;
  // The tab, and what a saved file is called: the customer's name first when there is one.
  const title = brand.title
    ? `${brand.title} — ${t('uiTitle')}`
    : `${t('uiTitle')} — ${graph.tenant} / ${environment}`;
  const icon = brand.logo ? `<link rel="icon" href="${escape(brand.logo)}">` : '';
  const payload = `<script id="ppgraph-payload" type="application/json">${embed({ graph, brand })}</script>`;

  // Replacer functions, not strings: a `$&` or `$'` in the data would otherwise be expanded.
  return readTemplate()
    .replace(/<html lang="[^"]*">/, () => `<html lang="${t.locale}">`)
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(title)}</title>${icon}`)
    .replace(PAYLOAD_MARKER, () => payload);
}

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escape(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char);
}
