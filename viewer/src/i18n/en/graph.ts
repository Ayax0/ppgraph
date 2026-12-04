import type { graph as reference } from "../de/graph";

export const graph: Record<keyof typeof reference, string> = {
  graphZoomIn: "Zoom in",
  graphZoomOut: "Zoom out",
  graphZoomLevel: "Zoom level",
  graphMiniMap: "Mini map",
  graphClose: "Close",

  graphEdgeCount: "×{count}",
  graphRelations: "{count} relation|{count} relations",
  graphObjects: "{count} object|{count} objects",
  graphObjectsShared: "{count} object · {shared} shared|{count} objects · {shared} shared",

  graphLegendHint: "Colour = technology · shape and stroke = meaning",
  graphLegendFrames: "Frames & groups",
  graphLegendCompact: "Compact",
  graphLegendFindings: "Findings & cascade",
  graphLegendDormant: "Flow turned off",
  graphLegendShared: "in several solutions",
  graphLegendUnresolved: "List not resolved",
  graphLegendSolution: "Solution",
  graphLegendGroup: "Group, expandable",
  graphLegendBundle: "bundled edges",
  graphLegendCompactList: "List · number = relations",
  graphLegendFindingDot: "Finding (compact)",
  graphLegendSelectedPath: "selected path",

  graphStyleTrigger: "triggers",
  graphStyleWrite: "creates · updates",
  graphStyleDelete: "deletes",
  graphStyleRead: "reads",
  graphStyleUnclear: "unclear, may write",
  graphStyleBind: "app binds data source",
  graphStyleCall: "calls flow",
  graphStyleContains: "site contains list",
  graphStyleMirror: "same list in another solution",

  graphStackTitle: "{count} similar flow|{count} similar flows",
  graphStackField: "one per {field}",
  graphSectionSharePoint: "SharePoint",
};
