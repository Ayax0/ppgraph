import type { NodeType } from "@shared/types";

import { createGlobalState } from "@vueuse/core";
import { computed, ref } from "vue";

import type { EdgeGroup } from "@/lib/meta";

/**
 * What the diagram and the relations table leave out. One state for the whole page: a filter set
 * on the diagram still holds in the table ("gilt für Diagramm und Beziehungen"). Not part of the
 * route — it narrows a view, it does not choose one.
 */
export const useFilters = createGlobalState(() => {
  const hiddenTypes = ref(new Set<NodeType>());
  const hiddenGroups = ref(new Set<EdgeGroup>());
  /** Disabled flows drawn as an outline; hidden when off. */
  const showDisabled = ref(true);
  /** Lists inside a frame per site, instead of a `contains` edge to the site. */
  const groupBySite = ref(true);

  const activeCount = computed(
    () =>
      hiddenTypes.value.size +
      hiddenGroups.value.size +
      Number(!showDisabled.value) +
      Number(!groupBySite.value),
  );

  function toggle<T>(set: Set<T>, value: T): void {
    if (set.has(value)) set.delete(value);
    else set.add(value);
  }

  return {
    hiddenTypes,
    hiddenGroups,
    showDisabled,
    groupBySite,
    activeCount,
    isTypeShown: (type: NodeType) => !hiddenTypes.value.has(type),
    isGroupShown: (group: EdgeGroup) => !hiddenGroups.value.has(group),
    toggleType: (type: NodeType) => toggle(hiddenTypes.value, type),
    toggleGroup: (group: EdgeGroup) => toggle(hiddenGroups.value, group),
    reset: () => {
      hiddenTypes.value.clear();
      hiddenGroups.value.clear();
      showDisabled.value = true;
      groupBySite.value = true;
    },
  };
});
