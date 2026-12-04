// Guards the two things about i18n that break silently:
//
//   1. a catalogue drifting out of step with the reference one — a missing key still compiles when
//      it is reached through a computed MessageKey, and a changed placeholder never fails to compile
//   2. the generated page losing its language or its data on the way into the viewer's HTML
//
// Runs against dist/, so `pnpm test` builds first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_LOCALE, LOCALES, format, isPlural, localeName, messagesFor } from '../dist/index.js';

const REFERENCE = 'de';

const placeholders = (value) => new Set([...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]));

// What the interactive picker offers. A language that cannot name itself would show up as a bare
// code in the prompt, and a default outside the registry would make `--locale` unreachable.
test('every locale names itself and the default is one of them', () => {
  assert.ok(LOCALES.includes(DEFAULT_LOCALE), `${DEFAULT_LOCALE} is not a registered locale`);
  for (const locale of LOCALES) {
    const name = localeName(locale);
    assert.notEqual(name, locale, `${locale} has no display name`);
    assert.equal(name, name.charAt(0).toUpperCase() + name.slice(1), `${locale}: not capitalised`);
  }
  assert.equal(localeName('de'), 'Deutsch');
  assert.equal(localeName('en'), 'English');
});

test('every locale carries every key of the reference catalogue', () => {
  const reference = Object.keys(messagesFor(REFERENCE));
  for (const locale of LOCALES) {
    const keys = Object.keys(messagesFor(locale));
    assert.deepEqual(reference.filter((key) => !keys.includes(key)), [], `${locale} is missing keys`);
    assert.deepEqual(keys.filter((key) => !reference.includes(key)), [], `${locale} has keys ${REFERENCE} does not`);
  }
});

test('a translation keeps the placeholders and the plural shape of the reference', () => {
  const reference = messagesFor(REFERENCE);
  for (const locale of LOCALES.filter((entry) => entry !== REFERENCE)) {
    const messages = messagesFor(locale);
    for (const [key, value] of Object.entries(reference)) {
      const translated = messages[key];
      assert.deepEqual(
        [...placeholders(translated)].sort(), [...placeholders(value)].sort(),
        `${locale}.${key} does not use the same placeholders as ${REFERENCE}.${key}`,
      );
      assert.equal(isPlural(translated), isPlural(value), `${locale}.${key} disagrees on having a plural form`);
      if (isPlural(translated)) {
        assert.equal(translated.split('|').length, 2, `${locale}.${key} needs exactly one | (singular|plural)`);
      }
    }
  }
});

// The Markdown table headers are full of pipes. They must survive the translator untouched — this
// is the regression guard for treating `|` alone as a plural separator.
test('a pipe without {count} is table syntax, not a plural', () => {
  for (const locale of LOCALES) {
    for (const [key, value] of Object.entries(messagesFor(locale))) {
      if (!value.includes('|') || isPlural(value)) continue;
      assert.equal(format(value, { count: 3 }, locale), value, `${locale}.${key} was cut at a pipe`);
    }
  }
  assert.equal(format('| A | B |', { count: 1 }, 'de'), '| A | B |');
});

// The viewer reads its wording from its own bundle and its data from one JSON element. What the page
// must get right is the language it says it is in, and data that arrives unchanged — including text
// that would end a <script> element early or that String.replace would expand.
test('the generated page carries its language and the report unchanged', async () => {
  const { renderHtml, translator } = await import('../dist/index.js');
  const tricky = "Flow </script><!--<script> $& $' end";

  for (const locale of LOCALES) {
    const graph = {
      schemaVersion: 2,
      generatedAt: '2026-08-13T09:00:00.000Z',
      locale,
      tenant: 'contoso',
      environment: { name: tricky, environmentId: 'Default-0000', dataverseUrl: null },
      sources: [], nodes: [], edges: [], warnings: [], selfTriggers: [], cascades: {}, sharedSources: [],
    };
    const brand = { title: 'Contoso AG', color: '#0a5c9e' };
    const html = renderHtml(graph, translator(locale), brand);

    assert.match(html, new RegExp(`<html lang="${locale}"`), `${locale}: wrong lang attribute`);
    assert.match(html, /<title>Contoso AG — /, `${locale}: the brand does not lead the title`);
    const embedded = /<script id="ppgraph-payload" type="application\/json">(.*?)<\/script>/s.exec(html);
    assert.ok(embedded, `${locale}: no embedded report`);
    assert.doesNotMatch(embedded[1], /<\/script|<!--/i, `${locale}: the data escapes its element`);
    assert.deepEqual(JSON.parse(embedded[1]), { graph, brand });

    // Unbranded, the environment's name is in the title: escaped, and not expanded by replace().
    const title = /<title>(.*?)<\/title>/s.exec(renderHtml(graph, translator(locale)))?.[1] ?? '';
    assert.ok(title.includes("Flow &lt;/script&gt;&lt;!--&lt;script&gt; $&amp; $&#39; end"), `${locale}: ${title}`);
  }
});
