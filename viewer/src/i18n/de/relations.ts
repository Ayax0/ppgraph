/**
 * Viewer wording — relations. Keys start with "relations" so they never collide with the shared report
 * catalogue (src/i18n), which the viewer also uses for node types, verbs and counts.
 * Plain text only: values are rendered as text, never as HTML.
 */
export const relations = {
  relationsDescription:
    "Jede Kante des Graphen als Zeile – zum Durchsuchen, Filtern und Sortieren.",
  relationsSearch: "Beziehungen filtern …",
  relationsCount: "{count} Beziehung|{count} Beziehungen",
  relationsShown: "{shown} von {count} Beziehungen",
  // The `contains` rows follow "Listen nach Site gruppieren", like the diagram's site frames.
  relationsWithoutContains: "ohne «Site enthält Liste»",
  relationsFiltersActive: "{count} Filter aktiv",
  // The chip for the route's node: "Nur Beziehungen von [WorkOrders] ×".
  relationsOfNode: "Nur Beziehungen von",
  relationsShowAll: "Alle Beziehungen zeigen",
  relationsShowInDiagram: "Im Diagramm zeigen",
  relationsActions: "Aktionen",
  relationsEmpty: "Keine Beziehung passt",
  relationsEmptyText: "Suchbegriff oder Filter ändern.",
} as const;
