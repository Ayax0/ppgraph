import type { relations as reference } from "../de/relations";

export const relations: Record<keyof typeof reference, string> = {
  relationsDescription: "Every edge of the graph as a row – to search, filter and sort.",
  relationsSearch: "Filter relations …",
  relationsCount: "{count} relation|{count} relations",
  relationsShown: "{shown} of {count} relations",
  relationsWithoutContains: "without «site contains list»",
  relationsFiltersActive: "{count} filter active|{count} filters active",
  relationsOfNode: "Only relations of",
  relationsShowAll: "Show all relations",
  relationsShowInDiagram: "Show in diagram",
  relationsActions: "Actions",
  relationsEmpty: "No relation matches",
  relationsEmptyText: "Change the search or the filters.",
};
