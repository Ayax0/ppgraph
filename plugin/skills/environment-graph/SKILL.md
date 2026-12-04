---
name: environment-graph
description: "Answers \"what does this set off\" for a Power Platform environment from a ppgraph report: which SharePoint list or Dataverse table triggers which cloud flow, what those flows write back, which canvas app binds what. Use before changing or bulk-editing list or table data, before renaming or deleting a list, flow or app, when a flow fires (or does not) and nobody knows why, when taking over or auditing an unfamiliar environment, and when someone wants a diagram of what runs where."
allowed-tools: mcp__plugin_ppgraph_ppgraph__graph_reports, mcp__plugin_ppgraph_ppgraph__graph_overview, mcp__plugin_ppgraph_ppgraph__graph_find, mcp__plugin_ppgraph_ppgraph__graph_node, mcp__plugin_ppgraph_ppgraph__graph_impact, mcp__plugin_ppgraph_ppgraph__graph_findings, mcp__plugin_ppgraph_ppgraph__graph_open
---

# Environment graph: what triggers what

**Ask the ppgraph MCP server; do not read the report files.** Its connect-time instructions say how
to read an answer, and each tool's description says what it answers: follow them. This skill holds
what the server cannot know: when a report is out of date, how to build one, and how to hand a
person the picture.

**Project conventions come first.** Where the project's instructions say where reports live or which
options every build passes (label, language, branding, sign-in), they override the defaults here.

Answer from the graph before opening flows one by one: one `graph_impact` replaces reading every flow
that might listen to a list. Open a flow only for what the graph cannot say, such as an expression
or a run's history. When someone wants an overview, that is the diagram (§4), not a chat answer.

## 1. No report, or an old one

**No report** for the environment at hand: say so in one line and offer to build one. Do not build
unasked: it takes a minute or two and can open a sign-in window.

**Offer to rebuild**, or say in one line that you will, when:

- **`ageDays` is 7 or more**;
- **the wiring changed since the build**, by you or anyone else: a new or rewired flow, a list,
  column or table added or removed, an app bound to something new. Age does not matter here;
- **the question is why something happened.** Then even yesterday's report is worth refreshing:
  "why did this fire" is exactly the question a stale report gets wrong.

Not every change counts. A formula inside an app, a renamed label, edited list *data*: none of that
moves an edge, and rebuilding for it costs a minute or two for nothing. What counts is anything that
changes what triggers what, what writes where, or what binds to what.

## 2. Building and refreshing

**Prefer `graph_build`.** It runs the same ppgraph as the server and writes where the server reads.
The CLI (`npx -y ppgraph --help`) is for what the tool does not do: `--list-environments` to see
which environments the signed-in account can reach, and `--logout`.

⚠ **ppgraph remembers no options between runs.** Label, language, branding and narrowing are
whatever *this* call passes, and a refresh that leaves them out silently produces a differently
titled or differently languaged report. `graph-index.md` opens with the exact command that produced
it: on a refresh, take every option from there or from the project's conventions.

**ppgraph signs itself in**, into its own token store: an existing `az`, PnP or Power Platform CLI
sign-in does not spare the person a browser window, and this one does not sign those in. On the
first build against a tenant up to two browser windows open (Power Platform, then SharePoint), and
none after that until a token expires. Tell the person beforehand, in one line and in their
language; never mention client ids.

The options that need judgement:

| Option | When |
|---|---|
| `environment` | always, unless the account sees only one. Without it the tool builds the *first* environment the account sees |
| `label` | the name the organisation uses for itself: a report can end up in front of them |
| `locale` | the person's language. Default `en` |
| `refreshNames` | when a list was added or renamed since the last build. List names are cached per report folder, so without it a new list shows as a GUID and a renamed one keeps its old name |
| `skip: ["sharepoint"]` | much faster, but lists keep their GUIDs. ⚠ Never skip `dataverse`: solutions, environment variables and the flows Dataverse holds hang off it, so the flow count collapses and no solution survives |
| `brandTitle`, `brandLogo`, `brandColor` | only when the project's conventions ask for them |

## 3. A report about one solution

Documenting one project is the same build plus `solutions`, written to its own folder so the
environment report stays where it is: `out` set to a sibling of the environment report's `path`
(from `graph_reports`), such as `<path>-<solution>`. `out` must lie inside the server's report
location, so give it as an absolute path.

Every file then names the solution in its header, so a narrowed report cannot be mistaken for the
environment. Lists the solution shares with others still appear: leaving them out would hide exactly
the dependencies a hand-over has to mention. Narrowing is the only reason for a second folder.

## 4. Handing a person the picture

**`graph_open` puts the diagram on their screen**, with no path to copy. Offer it whenever a picture
explains faster than a paragraph: a cascade over three levels, a list five solutions share, "why is
all this connected".

`graph.html` opens in any browser, offline, in the language the report was built in. Tell them, in
one or two sentences and in their language, what makes it readable without a tour:

- each frame is one solution, and colour and icon are the product: Power Automate blue, Power Apps
  purple, SharePoint teal, Dataverse green;
- clicking anything opens a panel with the useful questions (*What happens when I write here?*,
  *What breaks if I rename this?*, *Why does this flow run?*) and a link into the thing itself;
- **Findings** lists what is broken or about to break, and search (Ctrl K, ⌘K on a Mac) finds
  anything by name.

*Why is the same list drawn twice?* Because two solutions use it, and each frame shows everything
that belongs to it. It is one list, marked as shared.

Never walk them through JSON, the report files or the CLI.

## 5. A snapshot, not a store

Never edit a report by hand; rebuild it. What turns out to be true and lasting (a site nobody knew
about, a dangerous loop, a link the graph cannot see) belongs in the project's own notes or
configuration, where the next session finds it. The next build overwrites the report.

## Without the server

When the MCP server is not available, the files are four sizes rather than four views:
`graph-index.md` is the entry point and is read whole; `graph.md` and `graph-flows.md` are large and
are searched, never read; `graph.json` is a database, queried on machine values (`state`, `on`,
`kind`, `verb`, `resolved`), never on the wording beside them.
