# ppgraph

**See what is wired to what in a Power Platform environment.**

A grown environment is a web nobody can see. SharePoint lists trigger Power Automate cloud flows;
those flows write back into other lists and into Dataverse tables, which trigger the next flows;
Power Apps canvas apps sit on top, binding some of it and calling the rest. None of that is written
down anywhere — the only way to find out what a change touches is to open every flow, one at a time,
and read its trigger and its actions.

ppgraph reads the whole environment once and turns it into a report that answers the questions you
otherwise cannot:

- **What happens if I write here?** Every flow that a create, update or delete on a list sets off —
  with the conditions that decide whether it really fires, and what those flows set off in turn.
  The question to ask before a bulk edit, an import or a data cleanup.
- **What breaks if I rename or delete this?** Everything that depends on a given list, flow or app.
- **Why did that flow run?** What can start it — a list, an app, a parent flow — and under which
  condition.
- **What is already broken?** Flows that trigger on a list they write to themselves without a guard
  (endless loops waiting to happen), lists whose environment variable points at nothing, flows
  nothing calls any more, disabled flows.
- **What runs here at all?** For an environment you took over rather than built.

You get one interactive diagram for people, three Markdown files and a JSON graph for tools — and an
MCP server, so an AI agent can ask these questions directly instead of reading files.

Needs **Node 18 or newer**. Nothing else: no Azure CLI, no PowerShell, no app registration — it
signs itself in through your browser.

---

## Quick start

### As a command-line tool

```bash
npx ppgraph
```

It asks which environment to read, where to put the report, and in which language — then opens your
browser once to sign in. Everything can be given up front instead:

```bash
npx ppgraph --environment "Production" --out ./reports/contoso --open
```

### As an MCP server

Add this to your agent's MCP configuration (`.mcp.json`, `claude_desktop_config.json`, …):

```json
{
  "mcpServers": {
    "ppgraph": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "ppgraph", "mcp", "--reports", "reports/{tenant}/{environment}"]
    }
  }
}
```

### As a Claude Code plugin

The plugin brings the MCP server and a skill that tells Claude when to ask it, when a report is out
of date and how to build one:

```bash
claude plugin marketplace add Ayax0/ppgraph
claude plugin install ppgraph@ppgraph
```

Reports then land in `<user data dir>/ppgraph/reports/{tenant}/{environment}`; set
`PPGRAPH_REPORTS` to an absolute template to put them elsewhere. Use the plugin or your own
`.mcp.json` entry, not both: each starts its own server.

With the MCP server or the plugin, your agent can now ask questions instead of reading files:

> *"What happens if I write to the Orders list?"*
> *"Which flows have no caller?"*
> *"Build a fresh report for the production environment."*

---

## What it looks like

Select any list and ask what happens when you write to it: which flows a create, update or delete
starts, under which conditions, which of them write back, and what that sets off in turn.

<img src="examples/screenshot-impact.png" width="820" alt="Impact analysis of one list: the flows an update starts, stage by stage, with a summary beside them">

<table>
<tr>
<td><a href="examples/screenshot-overview.png"><img src="examples/screenshot-overview.png" width="400" alt="The whole environment, one frame per solution, its apps, flows and lists as coloured bars"></a></td>
<td><a href="examples/screenshot-solution.png"><img src="examples/screenshot-solution.png" width="400" alt="One solution up close: its apps, flows and lists by site, with names and arrows"></a></td>
</tr>
<tr>
<td>The whole environment — one frame per solution</td>
<td>One solution up close — names and arrows appear as you zoom in</td>
</tr>
<tr>
<td><a href="examples/screenshot-dependencies.png"><img src="examples/screenshot-dependencies.png" width="400" alt="Everything that refers to one list, grouped by solution"></a></td>
<td><a href="examples/screenshot-findings.png"><img src="examples/screenshot-findings.png" width="400" alt="Findings by severity, with the facts behind the selected one and a remedy"></a></td>
</tr>
<tr>
<td>What breaks if you rename a list — everything that refers to it</td>
<td>Findings by severity, each with its facts and a remedy</td>
</tr>
</table>

The report shown is generated from a fictional environment (six solutions, 42 flows, 26 lists, eight
apps) and lives in [`examples/sample-report/`](examples/sample-report/) — open `graph.html` in any
browser, no server and no network needed. Rebuild it with `node scripts/sample-report.mjs`.

---

## What you get

One directory with five files:

| File | For | What it is |
|---|---|---|
| `graph.html` | **people** | interactive diagram — opens in any browser, works offline, in your language |
| `graph-index.md` | agents | the entry point: what is in this environment, and where the rest is |
| `graph.md` | agents | the digest — trigger map, cascades, self-triggers |
| `graph-flows.md` | agents | one section per cloud flow |
| `graph.json` | tools | the complete graph as data |

Every file records the exact command that produced it, so refreshing a report never needs guesswork.

---

## The MCP tools

| Tool | Answers |
|---|---|
| `graph_find` | a name → a node. **The entry point for everything else** |
| `graph_impact` | what a write to this list sets off, with conditions and follow-on flows |
| `graph_node` | one thing in full: trigger, conditions, connectors, every read and write |
| `graph_findings` | self-triggers, unresolved references, flows nothing calls, disabled flows |
| `graph_overview` | what is in this environment: counts, solutions, findings |
| `graph_reports` | which reports this server can read |
| `graph_build` | read an environment and write a fresh report |
| `graph_open` | open `graph.html` for a person |

Answers are capped at 24 kB and say what they left out, so no single call floods your agent's
context. Each one names the report it came from and how old it is.

### Where reports are stored

| | |
|---|---|
| `--reports "<template>"` | where a build lands. Placeholders: `{tenant}`, `{environment}`, `{label}` |
| `--root <path>` | an additional place to look for existing reports; repeatable |
| `--allow-any-out` | let a tool write outside those locations (off by default) |

Without `--reports`, reports go to `<user data dir>/ppgraph/reports/{tenant}/{environment}`. A
relative template is relative to the server's working directory.

---

## CLI options

Nothing is required — anything you leave out is discovered or asked for.

**Which environment**

| Option | |
|---|---|
| `--environment <name\|guid>` | environment to read (alias `--env`) |
| `--tenant <domain\|guid>` | Entra tenant to sign in to |
| `--dataverse-url <url>` | Dataverse organisation URL; discovered when omitted |
| `--account <upn>` | account to suggest at the sign-in prompt |
| `--list-environments` | list what this account can see, then exit |

**What to read**

| Option | |
|---|---|
| `--solution <a,b>` | report only these solutions; repeatable |
| `--skip <a,b,c>` | leave collectors out: `powerapps`, `powerautomate`, `dataverse`, `solutions`, `variables`, `sharepoint` |
| `--no-sharepoint` | shorthand for `--skip sharepoint` — much faster, but lists keep their IDs |
| `--refresh-names` | discard the cached SharePoint list names |

**Output**

| Option | |
|---|---|
| `--out <path>` | target directory |
| `--locale <de\|en>` | language of `graph.html` (default `en`); the other files are always English |
| `--label <text>` | what the report calls this tenant |
| `--site-name <url>=<name>` | a friendlier name for one site; repeatable |
| `--open` | open the report when finished |
| `--quiet`, `--no-color` | results and errors only / no colour |

**Branding** — optional; without them the report looks plain.

| Option | |
|---|---|
| `--brand-title <text>` | the report's name, in the side bar, the top bar and the browser tab |
| `--brand-logo <path\|url>` | replaces ppgraph's mark in the side bar and is the tab's icon; inlined, so the file stays self-contained |
| `--brand-color <#rrggbb>` | a thin band along the top, and the mark's tile when there is no logo. Not applied to nodes — their colours are the products' own |

**Sign-in**

| Option | |
|---|---|
| `--logout` | forget the stored sign-in; `--tenant` narrows it to one |
| `--sharepoint-client-id <id>` | application to sign in with for SharePoint, when the default is refused |
| `--no-sharepoint-login` | never open a browser for SharePoint; lists may keep their IDs |

---

## Signing in

ppgraph holds its own tokens — it does not use or affect any other tool's sign-in.

A machine that has never run it against a tenant opens **up to two browser windows**: one for Power
Platform, one for SharePoint. After that, none, until a token expires.

Both sign-ins use Microsoft first-party applications that are already registered in every tenant, so
**nothing has to be registered and no admin has to be involved**. A tenant that refuses the
SharePoint one can supply its own through `--sharepoint-client-id`.

### Where the tokens are kept

Only **refresh tokens** are persisted, in `<user data dir>/ppgraph/tokens.json`; access tokens live
in memory for the life of the process.

**That file is encrypted.** The key is a 32-byte random value held in the operating system's own
keystore — Credential Manager on Windows, Keychain on macOS, the Secret Service on Linux — and it
never goes into the file. So the file on its own is useless: a copy, a backup, a synced folder or a
stray archive carries no working credential off the machine. The key is scoped to the store's
location, so a second `PPGRAPH_HOME` gets a second key and signing out of one leaves the other
alone.

What this does **not** protect against is code already running as you: it can ask the keystore for
the key, exactly as it could with any other tool's cache. The guarantee is portability, not
isolation.

**Where no keystore answers** — a Linux host with no desktop session, a container, CI — nothing is
written at all, and you sign in again next run. A refresh token is long-lived and works from
anywhere, so leaving one in the clear is the worse trade. Set
`PPGRAPH_ALLOW_PLAINTEXT_TOKENS=1` to accept that trade knowingly, or `PPGRAPH_NO_KEYSTORE=1` to
ignore the keystore even where there is one. A store that is already there is left as it is: a
locked keyring costs this run its saved sign-in, never the file.

`--logout` removes the stored sign-in; when nothing is left, the key is deleted too. When the store
cannot be opened (a locked keyring), it fails instead of reporting a sign-out it did not make.

### Signing in from somewhere else

A sign-in broker — a tool that signs in once per client and hands the result to the tools that need
it — gives ppgraph its sign-in through `ppgraph auth`. These commands are the contract;
`tokens.json` and its format stay private to ppgraph. A refresh token is only ever read from stdin and
never appears in any output.

```sh
ppgraph auth import < sign-in.json
ppgraph auth status --tenant <id|domain> --client-id <guid> [--refresh [--resource <url>]]
ppgraph auth remove --tenant <id|domain> --client-id <guid> [--oid <guid>]
```

**`import`** reads one JSON object from stdin and stores it exactly as a sign-in made by ppgraph
itself: one entry per client, tenant and user, which replaces an earlier one and keeps its aliases.
Other entries stay. No network, no browser. It exits 0 only once the entry reads back from disk.

```json
{
  "tenantId": "<guid>",
  "aliases": ["contoso.onmicrosoft.com"],
  "clientId": "<guid>",
  "oid": "<guid>",
  "upn": "maker@contoso.onmicrosoft.com",
  "refreshToken": "<refresh token>"
}
```

`aliases` is optional: the other names `--tenant` may be given as. Unknown fields are refused. The
clients ppgraph signs in with are `04b07795-8ddb-461a-bbee-02f9e1bf7b46` (Azure CLI) and
`9bc3ab49-b65d-410a-85ad-de819febfddc` (SharePoint Online Management Shell), or whatever
`--client-id` and `--sharepoint-client-id` name.

**`status`** prints what is stored for one tenant and client, never the token:

```json
{
  "signedIn": true,
  "tenantId": "<guid>",
  "clientId": "<guid>",
  "oid": "<guid>",
  "upn": "maker@contoso.onmicrosoft.com",
  "obtainedAt": "2026-12-04T09:30:00.000Z"
}
```

Without a stored sign-in it prints `{ "signedIn": false }`. It reads the store and nothing else,
unless `--refresh` is given: then it redeems the refresh token once, silently, as a run would, and
adds `"refresh": { "ok": true, "resource": "…" }` or `{ "ok": false, "error": "…", "resource": "…" }`.
Only `invalid_grant` removes the stored token; a network error, a throttle or an outage keeps it.
`--resource` defaults to Power Automate for the Azure CLI client; every other client needs it, a
SharePoint one its host (`https://contoso.sharepoint.com`).

**`remove`** removes the entries for that tenant and client, or for one user of it with `--oid`, and
prints them as `{ "removed": [ … ] }`. Nothing to remove is not an error. `--logout` still removes a
tenant for both clients at once.

| Exit code | |
|---|---|
| `0` | done; for `status`, signed in (and with `--refresh`, the refresh worked) |
| `1` | failed: bad arguments or input, or with `--refresh` a failure that kept the sign-in |
| `2` | `status`: not signed in, or `--refresh` was refused with `invalid_grant` and the sign-in removed |
| `3` | the token store cannot be used right now — usually a locked keyring; retry once it is unlocked. Nothing was changed, unless an import was written but did not read back (the keystore did not keep its key) |

Errors go to stderr as one line. Set `PPGRAPH_NO_INTERACTIVE_SIGN_IN=1` where the broker owns
signing in: the CLI and the MCP server then never open a browser or start a device code, and a
missing sign-in fails with a pointer to the sign-in page instead.

---

## Environment variables

| | |
|---|---|
| `PPGRAPH_HOME` | where tokens and default report locations live |
| `PPGRAPH_REPORTS` | the report template, same as `--reports` |
| `PPGRAPH_NO_BROWSER` | never open a browser; the device-code sign-in still works |
| `PPGRAPH_NO_INTERACTIVE_SIGN_IN` | never sign in interactively — no browser, no device code; for a [sign-in broker](#signing-in-from-somewhere-else) |
| `PPGRAPH_ALLOW_PLAINTEXT_TOKENS` | store tokens unencrypted where no OS keystore is available |
| `PPGRAPH_NO_KEYSTORE` | ignore the OS keystore, as if this host had none |

---

## Reading a report

`graph.html` is a single file: open it in any browser, offline. The side bar holds the views and
the solutions.

- **Diagram** — the whole environment, one frame per solution. Zoomed out, each solution is a tile;
  closer in, its apps, flows and lists appear as coloured bars; closer still, with names and arrows.
  Every type carries its product's own icon and colour: Power Automate blue, Power Apps purple,
  SharePoint teal, Dataverse green. **Legend** explains each line and mark, **Environment** shows
  what was read and where to start.
- **Click anything** to see what it deals with, and to ask about it: *What happens when I write
  here?* (the impact analysis, stage by stage, per create, update or delete), *What breaks if I
  rename this?* (everything that refers to it), *Why does this flow run?*
- **Findings** — what is already broken or about to break, most severe first.
- **Relations** — every relation as a table, to search, filter and sort.
- **Search** (Ctrl K, ⌘K on a Mac) finds anything by name; **Filter** narrows what the diagram and
  the relations table show. Each view is in the address, so back and forward work as on any web page.

**If you read the files instead of asking the tools**, they are four sizes rather than four views:
`graph-index.md` is the entry point and is meant to be read whole; `graph.md` and
`graph-flows.md` are large and meant to be searched, never read; `graph.json` is a database, meant
to be queried. Filter it on machine values — `state`, `on`, `kind`, `verb`, `resolved` — never on
the wording beside them.

---

## License

[GNU AGPL v3](LICENSE) or later. ppgraph is free software: use it, change it, share it.
If you build on it and pass your work on — including by running a modified version as a network
service — that work has to be free software too.

Copyright (C) 2026 Simon Gander

Microsoft, SharePoint, Power Apps, Power Automate and Dataverse are trademarks of the Microsoft
group of companies. The product icons in the report are Microsoft's, used under Microsoft's terms
(see [viewer/src/assets/brand](viewer/src/assets/brand/README.md)); the AGPL does not cover them.
