/**
 * Viewer wording — findings. Keys start with "findings" so they never collide with the shared report
 * catalogue (src/i18n), which the viewer also uses for node types, verbs and counts.
 * Plain text only: values are rendered as text, never as HTML.
 *
 * Per kind (see FINDING_META): a title, the text of its detail and the remedy ("Abhilfe").
 */
export const findings = {
  findingsUnguardedSelfTrigger: "Selbst-Trigger ohne Bedingung",
  findingsUnguardedSelfTriggerText:
    "Dieser Cloud Flow schreibt mit einer Aktion in seine eigene Trigger-Quelle, und sein Trigger hört auf genau diese Schreibart. Ohne Trigger-Bedingung feuert er endlos, sofern nichts anderes ihn begrenzt.",
  findingsUnguardedSelfTriggerRemedy:
    "Eine Trigger-Bedingung, die den eigenen Schreibzugriff ausschliesst – etwa auf ein Feld, das nur dieser Flow setzt.",

  findingsUnresolvedList: "Liste gibt es auf der Site nicht",
  findingsUnresolvedListText:
    "Die Referenz zeigt auf die GUID {listId}, und die Site kennt keine Liste mit dieser GUID – sie wurde gelöscht oder neu angelegt. Alles, was hier zugreift, läuft ins Leere.",
  findingsUnresolvedListRemedy:
    "Die Liste neu verbinden: in der Umgebungsvariable, wenn eine sie setzt, sonst in jeder App und jedem Cloud Flow, der zugreift.",
  findingsUnresolvedViaVar: "über Umgebungsvariable {envVar}",
  findingsUnresolvedLiteral: "fest eingetragen, keine Umgebungsvariable",

  findingsDeadTrigger: "Niemand startet diesen Flow",
  findingsDeadTriggerNote: "PowerApps-Trigger ohne App",
  findingsDeadTriggerText:
    "Der Trigger erwartet den Aufruf aus einer Canvas App, aber weder eine App noch ein anderer Cloud Flow verweist darauf. Meist wurde der Flow umbenannt, nachdem er in die App eingebunden wurde – dort steht noch der alte Name.",
  findingsDeadTriggerRemedy:
    "Den Cloud Flow in der Canvas App neu hinzufügen. Reparieren lässt sich das nur in der App selbst.",

  findingsSharedSource: "In mehreren Lösungen",
  findingsSharedSourceText:
    "Mehrere Lösungen benutzen dasselbe Objekt – keine Kopien. Ein Schreibzugriff wirkt damit über die Lösungsgrenze hinweg, und bei Export und Import brechen hier die Abhängigkeiten.",
  findingsSharedSourceRemedy:
    "Festlegen, welche Lösung die Liste oder Tabelle führt, und sie in den anderen beim Export als Abhängigkeit mitnehmen.",

  findingsDisabledFlow: "Deaktivierter Flow",
  findingsDisabledFlowText:
    "Dieser Cloud Flow ist ausgeschaltet: Sein Trigger feuert nicht, seine Schreibzugriffe finden nicht statt. Die Kaskaden zählen ihn trotzdem mit – eingeschaltet ist er schnell wieder.",
  findingsDisabledFlowRemedy:
    "Löschen, wenn er nicht mehr gebraucht wird; sonst vor dem Einschalten prüfen, was er auslöst.",

  findingsGuardedSelfTrigger: "Selbst-Trigger mit Bedingung",
  findingsGuardedSelfTriggerText:
    "Dieser Cloud Flow schreibt in seine eigene Trigger-Quelle, und sein Trigger hört auf diese Schreibart. Eine Trigger-Bedingung begrenzt ihn.",
  findingsGuardedSelfTriggerRemedy:
    "Prüfen, ob die Trigger-Bedingung den eigenen Schreibzugriff sicher ausschliesst – sonst feuert der Flow erneut.",
  findingsGuardedSelfTriggerGroup:
    "{count} Cloud Flow schreibt in seine Trigger-Quelle, durch eine Bedingung begrenzt.|{count} Cloud Flows schreiben in ihre Trigger-Quelle, alle durch eine Bedingung begrenzt.",

  findingsQuietSources:
    "Zur Info: {count} Liste oder Tabelle ohne Trigger|Zur Info: {count} Listen & Tabellen ohne Trigger",

  // The page: the list on the left, the selected finding on the right.
  findingsDescription:
    "Was in dieser Umgebung schon kaputt ist oder bald bricht – nach Schwere sortiert.",
  findingsList: "Befundliste",
  findingsDetail: "Befund",
  findingsNone: "Keine Befunde",
  findingsNoneText:
    "Nichts aufgefallen: kein Selbst-Trigger, keine verwaiste Referenz, kein ausgeschalteter Flow.",
  findingsPick: "Befund wählen",
  findingsPickText: "Links einen Befund wählen – mit Erklärung, Diagramm und Abhilfe.",
  // Between a flow and the list it writes back into ("Flow ↻ Liste").
  findingsWritesBack: "schreibt zurück in",
  findingsReading: "Einlesen",
  findingsSourcesRead: "{ok}/{count} Quellen gelesen",
  findingsSourceFailed: "nicht gelesen",

  // The facts next to the remedy.
  findingsFactTrigger: "Trigger",
  findingsFactCondition: "Trigger-Bedingung",
  findingsFactNone: "keine",
  findingsFactRefires: "Feuert erneut bei",
  findingsFactWrite: "Schreibzugriff",
  findingsFactWriteValue: "{verb} {target}",
  findingsFactAction: "Aktion",
  findingsFactState: "Status",
  findingsFactLinks: "{count} Beziehung|{count} Beziehungen",
  findingsRemedy: "Abhilfe",
  findingsShowInDiagram: "Im Diagramm zeigen",
  findingsAskImpact: "Was passiert, wenn ich in {name} schreibe?",
  // The diagram is a picture; this is what it says to a screen reader.
  findingsDiagram: "Diagramm: {nodes}",
  // Second line of a self-triggering flow in the diagram.
  findingsNoCondition: "ohne Bedingung",
} as const;
