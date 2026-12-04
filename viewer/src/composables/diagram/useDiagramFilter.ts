import type { ComputedRef } from "vue";

import { computed } from "vue";

import { useFilters } from "@/composables/useFilters";

import type { DiagramFilter } from "./shared";

/** The filter as one snapshot: a change to any part of it is one change for the mapping. */
export function useDiagramFilter(): ComputedRef<DiagramFilter> {
  const filters = useFilters();
  return computed(() => ({
    hiddenTypes: new Set(filters.hiddenTypes.value),
    hiddenGroups: new Set(filters.hiddenGroups.value),
    showDisabled: filters.showDisabled.value,
    groupBySite: filters.groupBySite.value,
  }));
}
