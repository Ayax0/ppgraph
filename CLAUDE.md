# ppgraph

A CLI and MCP server (`src/`) that reads a Power Platform environment and writes a report, plus the
viewer (`viewer/`) that becomes the report's single, offline `graph.html`.

pnpm workspace: the root package is the published CLI; `viewer/` is a private package whose build
output is copied into `dist/viewer/` and filled with data by `src/render/html.ts`. Viewer
dependencies never reach the published package.

The repo is also a Claude Code marketplace (`.claude-plugin/marketplace.json`) with one plugin,
`plugin/`: the MCP server started through `npx` and pinned to this release, plus the
`environment-graph` skill — how an agent uses the graph (when to ask, when a report is stale, how to
build one, how to hand it to a person). The skill stays generic: no customer, workspace or brand.
What the server's instructions and tool descriptions already say does not go into the skill.

**A release bumps three versions**: `package.json`, `plugin/.claude-plugin/plugin.json` and the
`ppgraph@<version>` pin in `plugin/.mcp.json` (`test/plugin.test.mjs` checks it). Publish to npm
before pushing the release commit, or plugin users start a server version that does not exist yet.

## Commands

| Where      | Command                           | What                                              |
| ---------- | --------------------------------- | ------------------------------------------------- |
| root       | `pnpm build` / `pnpm test`        | CLI build (tsc) + viewer build, node:test suite    |
| root       | `pnpm typecheck`                  | CLI types, then the viewer's `type-check`            |
| `viewer/`  | `pnpm dev`                        | Vite dev server with the sample report as data    |
| `viewer/`  | `pnpm build-only`                 | single-file build → `../dist/viewer/index.html`   |
| `viewer/`  | `pnpm type-check` / `pnpm lint`   | vue-tsc, ESLint (`--fix`)                          |
| `viewer/`  | `pnpm test:unit --run`            | Vitest                                             |

## Viewer

Vue 3 + Vite (not Nuxt: the output is one HTML file opened from disk, no server, no routes on a
server), shadcn-vue on Reka UI, Tailwind v4, `@xyflow/vue` for the canvas, vue-router with hash
history, VueUse. Everything is inlined by `vite-plugin-singlefile`: no lazy chunks, no dynamic
imports in production code, no `public/` assets, no network at runtime (fonts are bundled).

### Data contract

`index.html` carries `<!--ppgraph:payload-->`. `renderHtml` replaces it with
`<script id="ppgraph-payload" type="application/json">` holding `{ graph, brand }` (see
`viewer/src/lib/payload/`), and sets `<title>`, `lang` and the favicon. The graph is already worded
in the report locale (`graph.locale`); both message catalogues are bundled. In `pnpm dev` the
payload comes from `examples/sample-report/graph.json`.

Shared code is imported from `src/` through the `@shared` alias — only modules without Node
imports (`types.ts`, `i18n/*`). Types flow from `src/types.ts`; never redeclare a graph shape.

### Layers

Each layer may only use the layers above it. Logic lives in `lib/` and `composables/`, never in
pages; styles live in tokens and component variants, never in pages.

| Layer          | Folder                         | Contains                                                                 |
| -------------- | ------------------------------ | ------------------------------------------------------------------------ |
| Tokens         | `src/styles/`                  | shadcn semantic tokens + domain tokens (technology, severity, edges, canvas, brand), light and dark |
| Meta           | `src/lib/meta/`                | per node type / edge kind / severity: icon, tone, line style, label key — the single source for every component that shows one |
| Pure logic     | `src/lib/graph/`, `src/lib/layout/`, `src/lib/payload/` | model, roles, relations, cascade, findings, search; lane layout, routing, bundling; payload boundary. No Vue imports except `lib/meta`. Unit-tested |
| UI primitives  | `src/components/ui/`           | shadcn-vue components (owned, `cva` variants, `cn()`); added with the CLI, extended by variants |
| Domain kit     | `src/components/entity/`, `src/components/common/` | ppgraph vocabulary: TypeIcon, EntityChip, RelationBadge, ConditionCode, StateBadge, EdgeSwatch, SeverityBadge, KeyValueList, SectionCollapsible, PageHeader, EmphasisText, EmptyState |
| Graph kit      | `src/components/graph/`        | GraphCanvas (xyflow wrapper), node and edge components, canvas controls, legend |
| Features       | `src/components/<feature>/`    | shell, inspector, overview, findings, relations, search, filters, impact |
| Layouts        | `src/layouts/`                 | AppLayout (sidebar, topbar, main, inspector slot); ListLayout (AppLayout + page header frame for the list pages) |
| Pages          | `src/pages/`                   | one per route; compose features and call composables — no logic, no styles |
| State / glue   | `src/composables/`             | useGraph, useT, useNavigation, useFilters, useTheme; `diagram/` maps model + layout to canvas nodes per view |
| Wording        | `src/i18n/{de,en}/<domain>.ts` | viewer catalogue, one file per domain and language; `en` is checked against `de` |

### Rules

- Colours only through tokens (`bg-tech-flow`, `text-severity-critical`, `stroke-edge`). No hex
  values, no arbitrary colour utilities outside `src/styles/`.
- Font sizes only through the type scale in `src/styles/tokens.css` (`text-caption`, `text-body`,
  …), no `text-[…px]`. A new step is also added to `cn`'s list in `src/lib/utils.ts` (a test
  compares the two).
- A component that shows a node type, edge kind or severity takes its icon, tone and wording from
  `lib/meta`, never from a local map.
- A node type's icon is Microsoft's official product icon (`src/assets/brand/`, see its README),
  drawn unaltered: no recolouring, no tinted tile behind it, no state drawn into it.
- One folder per component, shadcn style: `components/<group>/<kebab-name>/` holds the `.vue`
  file(s) and an `index.ts` exporting the component and its `cva` variants (see
  `components/entity/type-icon/`). No `:class` ternaries for visual variants. `cn()` comes from
  `@/lib/utils` everywhere, shadcn's components included: `shadcn-vue add` writes
  `import { cn } from "cn"`, which ESLint flags — point it at `@/lib/utils`.
- Layouts compute positions and routes (`lib/layout`, returning `Layout` from `types.ts`); canvas
  nodes and edges only render the rect and path they are given.
- Interactive rows are not buttons containing buttons: a row is a `div`/`li`, its actions are links
  or buttons inside it.
- Navigation state (view, selected node, lens, verb) lives in the route (hash), so back/forward
  and breadcrumbs work and a state can be reopened.
- No user-facing string in a component: every text goes through `useT()` and a catalogue key.

## Version deviations

| Package      | Pinned        | Reason                                                                                         |
| ------------ | ------------- | ---------------------------------------------------------------------------------------------- |
| `typescript` (viewer) | `~6.0` | as scaffolded by create-vue: vue-tsc needs the JavaScript compiler API; TypeScript 7 is the native port |
| `typescript` (root)   | `^5.7` | CLI toolchain not migrated yet; unrelated to the viewer                              |
