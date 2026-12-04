/**
 * Viewer wording — search. Keys start with "search" so they never collide with the shared report
 * catalogue (src/i18n), which the viewer also uses for node types, verbs and counts.
 * Plain text only: values are rendered as text, never as HTML.
 */
export const search = {
  searchTitle: "Befehlspalette",
  searchDescription: "Listen, Tabellen, Flows, Apps und Lösungen suchen und öffnen",
  searchScope: "Suchbereich",
  searchScopeAll: "Alles",
  searchScopeData: "Listen",
  searchScopeFlows: "Flows",
  searchScopeApps: "Apps",

  searchGroupData: "Listen & Tabellen",
  searchGroupFlows: "Cloud Flows",
  searchGroupApps: "Canvas Apps & Lösungen",
  searchGroupQuestions: "Fragen",
  // A group shows its best hits; this row shows the rest of it.
  searchMoreData:
    "{count} weitere Liste oder Tabelle anzeigen|{count} weitere Listen & Tabellen anzeigen",
  searchMoreFlows: "{count} weiteren Cloud Flow anzeigen|{count} weitere Cloud Flows anzeigen",
  searchMoreApps: "{count} weiteren Treffer anzeigen|{count} weitere Apps & Lösungen anzeigen",

  // The line under a hit: what it is and where it sits.
  searchSolution: "Lösung",
  searchObjects: "{count} Objekt|{count} Objekte",
  searchInSolutions: "in {count} Lösung|in {count} Lösungen",
  searchTriggers: "triggert {count} Flow|triggert {count} Flows",
  searchOnlyIf: "nur wenn {condition}",
  searchDataSources: "{count} Datenquelle|{count} Datenquellen",
  searchFlows: "{count} Flow|{count} Flows",

  // **…** is set in bold (EmphasisText); {name} is filled in after, so a name stays plain text.
  searchAskWrite: "Was passiert, wenn ich in **{name}** schreibe?",
  searchAskRename: "Was bricht, wenn ich **{name}** umbenenne?",
  searchAskWhy: "Warum läuft **{name}**?",

  searchOpen: "Öffnen",
  searchImpact: "Impact",
  searchDependencies: "Abhängigkeiten",
  searchKeyNavigate: "Navigieren",
  searchKeyImpact: "Was passiert beim Schreiben?",
  searchKeyDependencies: "Was bricht beim Umbenennen?",
  searchKeyClose: "Schliessen",
  searchKeyEscape: "Esc",

  searchIdleTitle: "Wonach suchst du?",
  searchIdleText: "Name einer Liste, Tabelle, eines Flows, einer App, Site oder Lösung",
  searchEmptyTitle: "Keine Treffer",
  searchEmptyText: "Nichts heisst „{query}“, auch keine Site und keine Lösung.",
} as const;
