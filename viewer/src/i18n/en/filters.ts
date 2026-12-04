import type { filters as reference } from "../de/filters";

export const filters: Record<keyof typeof reference, string> = {
  filtersReset: "Reset",
  filtersDisplay: "Display",
  filtersGroupUnclear: "Unclear access",
  filtersGroupBinds: "App binds list/table",
  filtersGroupCalls: "Calls flow",
  filtersVerbCount: "{verb} {count}",
  filtersUnclearNote: "may write",
  filtersNoneInReport: "none in this report",
  filtersShowDisabled: "Show disabled flows",
  filtersShowDisabledNote: "{count} flow, as an outline|{count} flows, as an outline",
  filtersGroupBySite: "Group lists by site",
  filtersGroupBySiteNote: "Site as a frame instead of an edge",
  filtersActive: "{count} filter active|{count} filters active",
  filtersNoneActive: "No filter active",
  filtersAppliesTo: "applies to diagram and relations",
  filtersHidden: "{label} hidden",
  filtersUngrouped: "Lists without site frame",
  filtersRemove: "Remove filter: {label}",
  filtersChips: "Active filters",
};
