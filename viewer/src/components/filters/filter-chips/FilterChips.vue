<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { computed } from "vue";

import { FILTER_EDGE_GROUPS, EDGE_GROUP_META, ITEM_TYPES, NODE_META } from "@/lib/meta";
import { useFilters } from "@/composables/useFilters";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

import FilterChip from "./FilterChip.vue";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const t = useT();
const { hiddenTypes, hiddenGroups, showDisabled, groupBySite, toggleType, toggleGroup } =
  useFilters();

interface Chip {
  id: string;
  label: string;
  remove: () => void;
}

// In the panel's order, not in the order the filters were set.
const chips = computed(() => {
  const list: Chip[] = [];
  for (const type of ITEM_TYPES) {
    if (!hiddenTypes.value.has(type)) continue;
    const label = t("filtersHidden", { label: t(NODE_META[type].pluralKey) });
    list.push({ id: `type:${type}`, label, remove: () => toggleType(type) });
  }
  for (const group of FILTER_EDGE_GROUPS) {
    if (!hiddenGroups.value.has(group)) continue;
    const label = t("filtersHidden", { label: t(EDGE_GROUP_META[group].labelKey) });
    list.push({ id: `group:${group}`, label, remove: () => toggleGroup(group) });
  }
  if (!showDisabled.value) {
    const label = t("filtersHidden", { label: t("uiLegendDisabled") });
    list.push({ id: "disabled", label, remove: () => (showDisabled.value = true) });
  }
  if (!groupBySite.value) {
    const label = t("filtersUngrouped");
    list.push({ id: "site", label, remove: () => (groupBySite.value = true) });
  }
  return list;
});
</script>

<template>
  <ul
    v-if="chips.length"
    :aria-label="t('filtersChips')"
    :class="cn('flex flex-wrap items-center gap-1.5', props.class)"
  >
    <li v-for="chip in chips" :key="chip.id">
      <FilterChip :remove-label="t('filtersRemove', { label: chip.label })" @remove="chip.remove">
        {{ chip.label }}
      </FilterChip>
    </li>
  </ul>
</template>
