/**
 * Viewer wording — filters. Keys start with "filters" so they never collide with the shared report
 * catalogue (src/i18n), which the viewer also uses for node types, verbs and counts.
 * Plain text only: values are rendered as text, never as HTML.
 */
export const filters = {
  filtersReset: "Zurücksetzen",
  filtersDisplay: "Darstellung",
  // Edge groups the shared catalogue has no name for.
  filtersGroupUnclear: "Zugriff unklar",
  filtersGroupBinds: "App bindet Liste/Tabelle",
  filtersGroupCalls: "Ruft Flow auf",
  // One write verb and how often it occurs: "legt an 30".
  filtersVerbCount: "{verb} {count}",
  filtersUnclearNote: "kann schreiben",
  filtersNoneInReport: "keine in diesem Bericht",
  filtersShowDisabled: "Deaktivierte Flows zeigen",
  filtersShowDisabledNote: "{count} Flow, als Umriss|{count} Flows, als Umriss",
  filtersGroupBySite: "Listen nach Site gruppieren",
  filtersGroupBySiteNote: "Site als Rahmen statt Kante",
  filtersActive: "{count} Filter aktiv|{count} Filter aktiv",
  filtersNoneActive: "Kein Filter aktiv",
  filtersAppliesTo: "gilt für Diagramm und Beziehungen",
  // A chip for one active filter; {label} names what is hidden ("Lesezugriff").
  filtersHidden: "{label} ausgeblendet",
  filtersUngrouped: "Listen ohne Site-Rahmen",
  filtersRemove: "Filter entfernen: {label}",
  filtersChips: "Aktive Filter",
} as const;
