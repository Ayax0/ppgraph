/**
 * German catalogue — the reference locale. Its keys define the `Messages` type, so a new language
 * is one file that the compiler checks for completeness.
 *
 * Every value is a plain string, never a function: the whole catalogue is serialised into the
 * generated HTML so the browser half can use it without loading anything. Placeholders are
 * `{name}`; a value carrying BOTH a `|` and `{count}` is a `singular|plural` pair.
 *
 * ⚠ **Name the technology, never "die Daten".** A SharePoint list and a Dataverse table behave
 * differently — different trigger semantics, different re-fire rules, different migration story —
 * so wording that lumps them together hides the one thing a reader needs. Where a sentence really
 * covers both, it says "Liste oder Tabelle"; it never says "Datenquelle" unless that is the term
 * the product itself uses (a Canvas App binds *Datenquellen* — that one is precise).
 *
 * The register is technical throughout: Trigger, Schreibzugriff, Kante, Trigger-Bedingung — the
 * words the maker sees in the portal, not a description of what those words mean.
 */
export const de = {
  // --- node types ---------------------------------------------------------
  typeSite: 'SharePoint-Site',
  typeList: 'SharePoint-Liste',
  typeTable: 'Dataverse-Tabelle',
  typeFlow: 'Cloud Flow',
  typeApp: 'Canvas App',

  // --- what an edge does --------------------------------------------------
  verbTriggers: 'triggert',
  verbCreates: 'legt an',
  verbUpdates: 'ändert',
  verbDeletes: 'löscht',
  verbReads: 'liest',
  verbOther: 'greift zu',
  verbUses: 'bindet',
  verbCalls: 'ruft auf',
  verbContains: 'enthält',
  verbMirrors: 'ist dieselbe Instanz wie',

  // --- trigger wording ----------------------------------------------------
  trgItemCreated: 'Element erstellt',
  trgItemCreatedOrModified: 'Element erstellt oder geändert',
  trgItemOrFileModified: 'Element oder Datei geändert',
  trgItemDeleted: 'Element gelöscht',
  trgFileCreated: 'Datei erstellt (Eigenschaften)',
  trgFileCreatedOrModified: 'Datei erstellt oder geändert (Eigenschaften)',
  trgFileDeleted: 'Datei gelöscht',
  trgFileInFolderCreated: 'Datei im Ordner erstellt',
  trgFileInFolderModified: 'Datei im Ordner geändert',
  trgFromApp: 'PowerApps V2 (aus einer Canvas App)',
  trgManualOrChild: 'Manuell oder als Child-Flow',
  trgFromCopilot: 'Aus einem Copilot',
  trgHttp: 'HTTP-Anfrage',
  trgHttpConnector: 'HTTP-Anfrage (Connector)',
  trgHttpOther: 'HTTP-Anfrage ({kind})',
  trgSchedule: 'Zeitplan: alle {interval} {frequency}',
  trgRecordCreated: 'Datensatz erstellt',
  trgRecordUpdated: 'Datensatz geändert',
  trgRecordDeleted: 'Datensatz gelöscht',
  trgRecordCreatedOrUpdated: 'Datensatz erstellt oder geändert',
  trgRecordCreatedOrDeleted: 'Datensatz erstellt oder gelöscht',
  trgRecordUpdatedOrDeleted: 'Datensatz geändert oder gelöscht',
  trgRecordAnyChange: 'Datensatz erstellt, geändert oder gelöscht',
  trgRecordChanged: 'Dataverse-Änderung',
  trgSharePoint: 'SharePoint',
  trgConnector: '{connector}: {operation}',
  trgUnknown: 'unbekannt',

  // --- collector status ---------------------------------------------------
  srcDataverse: 'Dataverse',
  srcEnvVars: 'Umgebungsvariablen (Dataverse)',
  srcSolutions: 'Lösungen (Dataverse)',
  srcFlowsDataverse: 'Cloud Flows (Dataverse)',
  srcFlowsFlowApi: 'Cloud Flows (Power Automate)',
  srcApps: 'Canvas Apps',
  srcAppsDataverse: 'Canvas Apps (Dataverse)',
  srcAppsPowerApps: 'Canvas Apps (Power Apps)',
  srcTables: 'Dataverse-Tabellen',
  srcTablesFound: '{found} von {total} zugeordnet',
  srcSharePointNames: 'SharePoint-Listennamen',
  srcSkipped: 'übersprungen (--skip)',
  srcNoToken: 'kein Token ({error})',
  srcFound: '{count} gefunden',
  srcSolutionsFound: '{solutions} Lösungen, {objects} Objekte zugeordnet',
  srcFlowApiFound: '{visible} sichtbar, {only} nur dort bekannt',
  srcAppsFound: '{count} gefunden, {added} zusätzlich, {enriched} mit Site aus Dataverse',
  srcSitesRead: '{reached}/{total} Sites gelesen ({via})',

  // --- warnings that end up in the report ---------------------------------
  warnNoDataverse: 'Diese Umgebung hat kein Dataverse. Es zählt nur, was die Flow- und die PowerApps-API liefern.',
  warnDataverseUnreachable: 'Dataverse ({url}) ist nicht erreichbar. Es zählt nur, was die Flow- und die PowerApps-API liefern.',
  warnFlowsUnreadable: 'Cloud Flows liessen sich nicht aus Dataverse lesen ({error}).',
  warnSiteNamesMissing: 'Für {failed} von {total} SharePoint-Sites liessen sich die Listennamen nicht lesen. Dort steht im Graph die Listen-GUID.',
  warnTriggerUnresolved: '«{flow}» triggert auf SharePoint, aber Site und Liste liessen sich nicht auflösen.',
  warnChildFlowMissing: '«{flow}» ruft einen Child-Flow auf, der hier nicht gefunden wurde ({id}).',
  warnAppUnknown: '«{flow}» hat einen PowerApps-Trigger, aber weder eine Canvas App noch ein Cloud Flow verweist darauf. Häufigste Ursache: der Flow wurde umbenannt, nachdem er in die App eingebunden wurde — die App kennt ihn noch unter dem alten Namen.',

  // --- report: shell ------------------------------------------------------
  repTitle: 'Umgebungs-Graph — {tenant} / {environment}',
  idxTitle: 'Umgebungs-Graph — Index — {tenant} / {environment}',
  idxIntro: 'Einstieg für Agenten. Beantwortet «was gibt es hier» allein und sagt für alles andere, wo es steht.',
  idxSolutions: '## Lösungen',
  idxSolution: '- **{solution}** — Flows {flows} · Apps {apps} · Listen/Tabellen {sources}',
  idxFindings: '## Befunde',
  idxFindingUnguarded: '- ⚠ {count} Selbst-Trigger ohne Bedingung — feuern endlos (§3)',
  idxFindingSelf: '- {count} Selbst-Trigger insgesamt (§3)',
  idxFindingShared: '- {count} Listen/Tabellen in mehreren Lösungen — brechen bei Export/Import (§7)',
  idxFindingUnresolved: '- ⚠ {count} Referenzen nicht aufgelöst — zeigen ins Leere (Kopf von graph.md)',
  idxFindingQuiet: '- {count} Listen/Tabellen ohne Trigger — Schreibzugriff löst dort nichts aus (§6)',
  idxLookup: '## Wo steht was',
  idxLookupCascade: '- **Was passiert, wenn ich in X schreibe?** — `graph.md`, Überschrift `### <Technologie> <site>/<X>` suchen und nur diesen Abschnitt lesen ({tokens} Token).',
  idxLookupTrigger: '- **Welcher Flow hängt an X?** — `graph.md` §1, Zeile mit X suchen.',
  idxLookupFlow: '- **Was macht Flow Y?** — `graph-flows.md`, Überschrift `## Y` suchen ({tokens} Token).',
  idxLookupJson: '- **Alles Übrige** — `graph.json` **abfragen, nicht lesen** ({tokens} Token). Enthält Kaskadentiefe 3, `refiredBy` je Trigger-Kante und die rohen Bedingungen.',
  idxWarnWhole: '⚠ **`graph.md` und `graph-flows.md` nie am Stück lesen** — {digest} bzw. {flows} Token. Beide sind nach Überschriften durchsuchbar; eine gezielte Frage kostet einen Bruchteil davon.',
  repFlowsTitle: 'Cloud Flows im Detail — {tenant} / {environment}',
  repGenerated: '**Generierte Datei.** Änderungen daran gehen beim nächsten Lauf verloren.',
  repRebuild: 'Stand: {date}.{note} Neu erzeugen mit:',
  repOverviewNote: 'Übersicht: `graph.md`.',
  repScope: '**Umfang:** {scope}',
  repScopeSolution: '**Lösung:** {solutions}',
  repSources: '**Gelesen aus:** {sources}',
  repUnresolved: '**Nicht aufgelöst:**',
  repMoreEntries: '… und {count} weitere (siehe graph.json)',
  countSites: '{count} SharePoint-Site|{count} SharePoint-Sites',
  countLists: '{count} SharePoint-Liste|{count} SharePoint-Listen',
  countTables: '{count} Dataverse-Tabelle|{count} Dataverse-Tabellen',
  countFlows: '{count} Cloud Flow|{count} Cloud Flows',
  countApps: '{count} Canvas App|{count} Canvas Apps',

  // --- report: how a trigger source is written out ------------------------
  // Every row names its technology. "AbsenzConfig (pphr)" leaves the reader to infer SharePoint
  // from the fact that pphr looks like a site — which is exactly the guess this report should not
  // require. The site/list form is the path SharePoint itself uses.
  repSourceSharePoint: 'SharePoint {site}/{list}',
  repSourceSharePointNoSite: 'SharePoint ?/{list}',
  repSourceDataverse: 'Dataverse {table}',

  // --- report: sections ---------------------------------------------------
  repSec1: '## 1. Trigger — welche Liste oder Tabelle startet welchen Cloud Flow',
  repSec1Empty: '_Keine SharePoint-Liste und keine Dataverse-Tabelle dieser Umgebung triggert einen Cloud Flow._',
  repSec1Head: '| Trigger-Quelle | Cloud Flow | Trigger | Trigger-Bedingung | Status |',
  repSec2: '## 2. Schreibzugriff — welche Trigger dadurch feuern',
  repSec2Intro: 'Zwei Stufen tief. Führt eine Kette in eine Quelle mit eigenem Abschnitt, verweist ↦ dorthin.',
  repSec2Empty: '_Keine SharePoint-Liste und keine Dataverse-Tabelle dieser Umgebung triggert einen Cloud Flow._',
  repSec3: '## 3. Selbst-Trigger — Cloud Flows, die ihre eigene Trigger-Quelle beschreiben',
  repSec3Intro: 'Diese Cloud Flows schreiben mit einer Aktion in ihre eigene Trigger-Quelle, und ihr Trigger\nhört auf genau diese Schreibart. Ohne Trigger-Bedingung feuern sie endlos.',
  repSec3Note: '_Nicht aufgeführt sind Cloud Flows, deren Schreibzugriff den eigenen Trigger nicht auslöst — etwa\nein Update auf eine Liste mit Trigger «Element erstellt»._',
  repSec4: '## 4. Cloud-Flow-Index',
  repSec4Intro: 'Ausführlich je Cloud Flow: `graph-flows.md` im selben Ordner.',
  repSec4Head: '| Cloud Flow | Trigger | Status | Lösung |',
  repSec5: '## 5. Canvas Apps',
  repSec6: '## 6. Listen und Tabellen ohne Trigger',
  repSec6Intro: 'Ein Schreibzugriff feuert hier keinen Trigger. Lese- und Schreibzugriffe bleiben möglich.',
  repSec7: '## 7. Geteilte Listen und Tabellen — von mehreren Lösungen benutzt',
  repSec7Intro: 'Diese Listen und Tabellen hängen an mehr als einer Lösung. Schreibzugriffe wirken über die\nLösungsgrenze hinweg, und bei Export und Import brechen hier die Abhängigkeiten.',
  repNone: '_Keine._',

  // --- report: fragments --------------------------------------------------
  repGuarded: 'mit Trigger-Bedingung',
  repUnguarded: '⚠ **ohne Trigger-Bedingung**',
  repOnlyIf: 'nur wenn {condition}',
  repOwnSection: 'eigener Abschnitt «{list}»',
  repBackIntoChain: '↻ (zurück in eine Quelle dieser Kette)',
  repStartsNothing: 'kein Trigger',
  repUnusedSource: 'kein Zugriff',
  repNameUnresolved: '⚠ nicht auflösbar',
  repNoCaller: '⚠ kein Aufrufer gefunden',
  repUnresolvedVia: '⚠ nicht auflösbar — Umgebungsvariable {envVar}',
  repStatus: '- Status: {state}',
  repNoSolution: 'keiner Lösung zugeordnet',
  repSolution: 'Lösung: {solution}',
  repManaged: 'managed',
  repTrigger: '- Trigger: {label}',
  repTriggeredBy: '- Trigger-Quelle: {source}',
  repCalls: '- ruft Child-Flow auf: {flow}',
  repCalledBy: '- aufgerufen von: {flow}',
  repConnectors: '- Konnektoren: {connectors}',
  repDataSources: '- Gebundene Datenquellen: {sources}',
  repCallsFlows: '- Ruft Cloud Flows auf: {flows}',
  repUnknown: 'unbekannt',

  // --- viewer: chrome -----------------------------------------------------
  uiTitle: 'Umgebungs-Graph',
  uiSearch: 'Suchen …',
  uiSearchLabel: 'Knoten suchen',
  uiAllSolutions: 'Alle Lösungen',
  uiFit: 'Einpassen',
  uiDiagram: 'Diagramm',
  uiFilters: 'Filter',
  uiLegend: 'Legende',
  uiNodes: 'Knoten',
  uiEdges: 'Kanten',
  // The node filters ARE the technology key — each one names its product, and its swatch carries
  // that product's colour.
  uiFilterLists: 'SharePoint-Listen',
  uiFilterSites: 'SharePoint-Sites',
  uiFilterTables: 'Dataverse-Tabellen',
  uiFilterFlows: 'Cloud Flows',
  uiFilterApps: 'Canvas Apps',
  // A state, not a type — it sits with the node key because that is where a reader decodes what
  // they are looking at, and a hollow flow is the one shape on the canvas nothing else explains.
  uiLegendDisabled: 'Deaktivierte Flows',
  uiEdgeTriggers: 'Trigger',
  uiEdgeWrites: 'Schreibzugriff',
  uiEdgeReads: 'Lesezugriff',
  uiEdgeContains: 'Site → Liste',
  uiEdgeMirror: 'dasselbe Objekt',
  uiColSolution: 'Lösung',
  uiColFrom: 'Von',
  uiColRelation: 'Relation',
  uiColTo: 'Nach',
  uiColDetail: 'Bedingung / Aktion',

  // --- viewer: panel ------------------------------------------------------
  uiSelfTriggerIntro: 'Diese Cloud Flows schreiben in ihre eigene Trigger-Quelle:',
  uiUnresolved: 'Warnungen beim Einlesen',
  stateEnabled: 'Aktiviert',
  stateDisabled: 'Deaktiviert',
  uiNoSolutionGroup: '(ohne Lösung)',
  uiWithoutSite: 'ohne Site',
  uiDataverse: 'Dataverse',

  uiNoTriggerHere: 'Kein Trigger — ein Schreibzugriff startet hier keinen Cloud Flow.',
  uiUnresolvedNoVar: 'Die Referenz ist fest eingetragen, nicht über eine Umgebungsvariable.',
  uiStatusUnknown: 'Status unbekannt',
  uiNoNamedSolution: 'keiner Lösung zugeordnet',
  uiSolutionIs: 'Lösung {solution}',
  uiOnlyIf: 'nur wenn',
  // Joins several trigger conditions — all of them have to hold.
  uiAnd: 'und',
  uiTriggerUnknown: 'Trigger unbekannt',
  uiMoreEntries: '… und {count} weitere',

  uiSecCascade: 'Folge-Trigger eines Schreibzugriffs',
  uiSecTriggers: 'Getriggerte Cloud Flows',
  uiSecWritesInto: 'Schreibzugriff durch Cloud Flows',
  uiSecReadsHere: 'Lesezugriff durch Cloud Flows',
  uiSecUndetermined: 'Zugriff unklar — kann schreiben',
  uiSecUsedByApps: 'Canvas Apps mit dieser Datenquelle',
  uiSecStartedBy: 'Trigger-Quelle',
  uiSecCalledBy: 'Aufrufer',
  uiSecWritesTo: 'Schreibzugriff auf Listen & Tabellen',
  uiSecReadsFrom: 'Lesezugriff auf Listen & Tabellen',
  uiSecUsesData: 'Gebundene Datenquellen',
  uiSecCallsTheseFlows: 'Aufgerufene Cloud Flows',
  uiSecAlsoIn: 'Auch in diesen Lösungen',
  uiSecTechnical: 'Eigenschaften',
  uiDetailEnvVar: 'Umgebungsvariable',

  uiDetailSite: 'Site-URL',
  uiDetailEntries: 'Elemente',
  uiDetailSolution: 'Lösung',
  uiDetailConnectors: 'Konnektoren',
  uiDetailSource: 'Gelesen aus',
  uiDetailListId: 'Listen-GUID',
  uiDetailFlowId: 'Flow-ID',
  uiDetailWorkflowId: 'Workflow-ID',

  uiBackInChain: '↻ zurück in die Kette',
  uiStartsNothing: 'kein Trigger',
} as const;
