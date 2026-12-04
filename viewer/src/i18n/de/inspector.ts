/**
 * Viewer wording — inspector. Keys start with "inspector" so they never collide with the shared report
 * catalogue (src/i18n), which the viewer also uses for node types, verbs and counts.
 * Plain text only: values are rendered as text, never as HTML.
 *
 * `**…**` marks what an answer stresses; EmphasisText renders it bold. A `{name}` left in a value
 * is filled by EmphasisText too, so a node label is never read as markup.
 */
export const inspector = {
  inspectorClose: "Details schliessen",
  inspectorNotFound: "Dieses Objekt steht nicht im Bericht.",
  inspectorRelations: "Beziehungen",
  inspectorState: "Status",
  inspectorTrigger: "Trigger",

  // Actions under the header.
  inspectorIsolate: "Isoliert anzeigen",
  inspectorShowTable: "Als Tabelle zeigen",
  inspectorOpenSite: "Site öffnen",
  inspectorOpenList: "Liste öffnen",
  inspectorOpenPortal: "Im Portal öffnen",
  // The path the report itself names a list or table by ("SharePoint Purchasing/PurchaseRequests").
  inspectorCopyPath: "Pfad kopieren",
  inspectorCopyWorkflowId: "Workflow-ID kopieren",
  inspectorCopyFlowId: "Flow-ID kopieren",
  inspectorCopied: "Kopiert",

  // The questions a view answers; the environment card asks them too.
  inspectorQuestionWrite: "Was passiert, wenn ich hier schreibe?",
  inspectorQuestionRename: "Was bricht, wenn ich das umbenenne?",
  inspectorQuestionWhyRuns: "Warum läuft dieser Flow?",
  inspectorQuestionImpact: "Was passiert bei «{verb}»?",

  // A node's facts on the overview, joined with " · ".
  inspectorFactTriggers: "triggert **{count} Flow**|triggert **{count} Flows**",
  inspectorFactWriters: "**{count}** schreibt hinein|**{count}** schreiben hinein",
  inspectorFactBinds: "bindet **{count} Datenquelle**|bindet **{count} Datenquellen**",
  inspectorFactCalls: "ruft **{count} Flow** auf|ruft **{count} Flows** auf",
  inspectorFactLists: "enthält **{count} Liste**|enthält **{count} Listen**",
  inspectorFactNone: "Keine Beziehungen im Bericht.",

  // Why a flow runs.
  inspectorFiresOn: "Feuert bei",
  inspectorCallersNone: "Keiner – startet nur über den Trigger.",
  inspectorCallersMissing: "Keiner gefunden – nichts startet diesen Flow.",

  // What a write sets off (impact).
  inspectorImpactSummary:
    "**{count} Cloud Flow** startet direkt, die Kette reicht **{depth}** tief ({flows}).|**{count} Cloud Flows** starten direkt, die Kette reicht **{depth}** tief ({flows}).",
  inspectorImpactNone: "«{verb}» startet hier keinen Cloud Flow.",
  inspectorImpactSafe: "Die Kette startet sich nirgends selbst neu – **keine Endlosschleife**.",
  inspectorImpactGuarded:
    "Der erneut gestartete Flow hat eine Trigger-Bedingung – **keine Endlosschleife**, obwohl die Kette zurückschreibt.|Alle {count} erneut gestarteten Flows haben eine Trigger-Bedingung – **keine Endlosschleife**, obwohl die Kette zurückschreibt.",
  inspectorImpactUnguarded:
    "**{count} erneut gestarteter Flow** hat keine Trigger-Bedingung – **mögliche Endlosschleife**.|**{count} erneut gestartete Flows** haben keine Trigger-Bedingung – **mögliche Endlosschleife**.",
  inspectorImpactTruncated: "Die Kette geht weiter, als der Bericht sie verfolgt.",
  inspectorStage: "Stufe {stage}",
  inspectorStages: "{count} Stufe|{count} Stufen",
  inspectorFlows: "{count} Flow|{count} Flows",
  inspectorApps: "{count} App|{count} Apps",
  inspectorPath: "Ausgewählter Pfad",
  inspectorSteps: "{count} Schritt|{count} Schritte",
  inspectorPathHint: "Ein Element der Kaskade wählen, um seinen Weg dorthin zu sehen.",
  // The first step of a path: what happens to the changed list or table.
  inspectorPathCreate: "wird angelegt",
  inspectorPathUpdate: "wird geändert",
  inspectorPathDelete: "wird gelöscht",
  inspectorEndNotRefired: "Trigger hören nicht auf diesen Schreibzugriff",

  // What breaks on a rename (dependencies).
  // {target} is one of the inspectorTarget* values: the node, in the case "auf" asks for.
  inspectorRefersFlows:
    "**{count} Cloud Flow** in **{solutions}** verweist auf {target}.|**{count} Cloud Flows** in **{solutions}** verweisen auf {target}.",
  inspectorRefersApps:
    "**{count} Canvas App** in **{solutions}** verweist auf {target}.|**{count} Canvas Apps** in **{solutions}** verweisen auf {target}.",
  inspectorRefersBoth: "**{flows}** und **{apps}** in **{solutions}** verweisen auf {target}.",
  inspectorTargetList: "diese Liste",
  inspectorTargetTable: "diese Tabelle",
  inspectorTargetFlow: "diesen Flow",
  inspectorTargetApp: "diese App",
  inspectorTargetSite: "diese Site",
  inspectorRefersNone: "Nichts im Bericht verweist hierauf – ein neuer Name bricht nichts.",
  inspectorRenameNote:
    "Ob ein Flow sie über den Namen oder die GUID anspricht, steht nicht im Bericht.",
  // What the neighbours that refer to the node do with it.
  inspectorRoleTriggered: "Wird gestartet",
  inspectorRoleWriters: "Schreiben hinein",
  inspectorRoleUnclear: "Zugriff unklar",
  inspectorRoleReaders: "Lesen",
  inspectorRoleApps: "Bindet",
  inspectorRoleCallers: "Ruft auf",

  // A flow's writes.
  inspectorTriggersFlows: "triggert {count} Flow|triggert {count} Flows",
  inspectorImpactFrom: "Impact-Analyse ab {name}",

  // The environment card on the overview.
  inspectorEnvironment: "Umgebung",
  inspectorEnvHide: "Karte ausblenden",
  inspectorEnvSolutions: "Lösungen",
  inspectorEnvDisabled: "{count} deaktiviert",
  inspectorEnvAllFindings: "Alle ansehen",
  inspectorEnvNoFindings: "Keine Befunde",
  inspectorEnvQuestions: "Fragen an diese Umgebung",
  inspectorEnvPickData: "Liste oder Tabelle wählen",
  inspectorEnvPickAny: "Liste, Flow oder App wählen",
  inspectorEnvPickFlow: "Cloud Flow wählen",
} as const;
