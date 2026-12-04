/**
 * Viewer wording — impact. Keys start with "impact" so they never collide with the shared report
 * catalogue (src/i18n), which the viewer also uses for node types, verbs and counts.
 * Plain text only: values are rendered as text, never as HTML.
 *
 * `**…**` marks what a sentence stresses; EmphasisText renders it bold and fills `{name}` itself,
 * so a node label is never read as markup.
 */
export const impact = {
  // The bar over the cascade: "Was passiert bei [Anlegen | Ändern | Löschen] in PurchaseRequests?"
  impactQuestionBefore: "Was passiert bei",
  impactQuestionAfter: "in **{name}**?",
  impactVerbs: "Schreibart",
  impactLens: "Ansicht",
  impactLensCascade: "Kaskade",
  impactLensNeighbourhood: "Nachbarschaft",
  impactExitFocus: "Fokus beenden",

  // The column heads above the cascade.
  impactColumnCreated: "Angelegt",
  impactColumnUpdated: "Geändert",
  impactColumnDeleted: "Gelöscht",
  impactColumnStage: "Stufe {stage} · {count} Flow|Stufe {stage} · {count} Flows",
  impactColumnTargets: "schreiben in",
  impactColumnMore: "Stufe {stage}",
  impactColumnPan: "{label} – nach rechts schwenken",

  // What the cascade says about a flow or a written list.
  impactOnlyOn: "nur bei {verbs}",
  impactStartsOnlyOn: "startet nur bei «{verbs}»",
  impactEndNotRefired: "Trigger hören nicht darauf",

  // The note under the cascade.
  impactOutside: "Ausserhalb der Kaskade:",
  impactOutsideWriters: "{count} Schreibzugriff ohne Trigger|{count} Schreibzugriffe ohne Trigger",
  impactOutsideUnclear: "{count} unklarer Zugriff|{count} unklare Zugriffe",
  impactOutsideReaders: "{count} Lesezugriff|{count} Lesezugriffe",
  impactOutsideNone: "nichts.",
  impactShowNeighbourhood: "Nachbarschaft zeigen",

  // The dependencies view: "Was hängt an Notifications? nur direkte Nachbarn"
  impactFocusQuestion: "Was hängt an **{name}**?",
  impactFocusDirect: "nur direkte Nachbarn",
  impactInSolutions: "in {count} Lösung|in {count} Lösungen",
  impactWritesBack: "{verb} zurück",

  // What a neighbour is to the node in the centre (lib/graph Role), as a section caption.
  impactRoleTriggered: "Wird gestartet",
  impactRoleStartedBy: "Gestartet von",
  impactRoleWriters: "Schreiben hinein",
  impactRoleUnclear: "Zugriff unklar",
  impactRoleReaders: "Lesen",
  impactRoleCallers: "Aufgerufen von",
  impactRoleWrites: "Schreibt in",
  impactRoleReads: "Liest",
  impactRoleCalls: "Ruft auf",
  impactRoleBinds: "Bindet",
  impactRoleLists: "Listen",
  impactRoleApps: "Bindet",
  impactRoleSite: "Site",
} as const;
