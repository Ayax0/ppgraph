/**
 * Viewer wording — graph. Keys start with "graph" so they never collide with the shared report
 * catalogue (src/i18n), which the viewer also uses for node types, verbs and counts.
 * Plain text only: values are rendered as text, never as HTML.
 */
export const graph = {
  graphZoomIn: "Vergrössern",
  graphZoomOut: "Verkleinern",
  graphZoomLevel: "Zoomstufe",
  graphMiniMap: "Übersichtskarte",
  graphClose: "Schliessen",

  graphEdgeCount: "×{count}",
  graphRelations: "{count} Beziehung|{count} Beziehungen",
  graphObjects: "{count} Objekt|{count} Objekte",
  graphObjectsShared: "{count} Objekt · {shared} geteilt|{count} Objekte · {shared} geteilt",

  graphLegendHint: "Farbe = Technologie · Form und Strich = Bedeutung",
  graphLegendFrames: "Rahmen & Gruppen",
  graphLegendCompact: "Kompakt",
  graphLegendFindings: "Befunde & Kaskade",
  graphLegendDormant: "Flow deaktiviert",
  graphLegendShared: "in mehreren Lösungen",
  graphLegendUnresolved: "Liste nicht aufgelöst",
  graphLegendSolution: "Lösung",
  graphLegendGroup: "Gruppe, aufklappbar",
  graphLegendBundle: "gebündelte Kanten",
  graphLegendCompactList: "Liste · Zahl = Beziehungen",
  graphLegendFindingDot: "Befund (Kompakt)",
  graphLegendSelectedPath: "ausgewählter Pfad",

  // One line per edge style (lib/meta STROKE): what the line means, not which kinds share it.
  graphStyleTrigger: "triggert",
  graphStyleWrite: "legt an · ändert",
  graphStyleDelete: "löscht",
  graphStyleRead: "liest",
  graphStyleUnclear: "unklar, kann schreiben",
  graphStyleBind: "App bindet Datenquelle",
  graphStyleCall: "ruft Flow auf",
  graphStyleContains: "Site enthält Liste",
  graphStyleMirror: "dieselbe Liste in einer anderen Lösung",

  // Alike flows folded into one (lib/graph stacks): "8 ähnliche Flows · je eine StatusNumber".
  graphStackTitle: "{count} ähnlicher Flow|{count} ähnliche Flows",
  graphStackField: "je eine {field}",
  // A card's lists in one block, when they are not framed by site (filter "nach Site gruppieren").
  graphSectionSharePoint: "SharePoint",
} as const;
