<script setup lang="ts">
import type { EdgeKind } from "@shared/types";

import type { EdgeGroup } from "@/lib/meta";

import {
  FILTER_EDGE_GROUPS,
  EDGE_GROUP_META,
  WRITE_KINDS,
  ITEM_TYPES,
  EDGE_META,
  NODE_META,
} from "@/lib/meta";
import { EdgeSwatch } from "@/components/entity/edge-swatch";
import { TypeIcon } from "@/components/entity/type-icon";
import { useFilters } from "@/composables/useFilters";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { useGraph } from "@/composables/useGraph";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useT } from "@/composables/useT";

import FilterSection from "./FilterSection.vue";
import FilterOption from "./FilterOption.vue";

const t = useT();
const { model } = useGraph();
const {
  showDisabled,
  groupBySite,
  activeCount,
  isTypeShown,
  isGroupShown,
  toggleType,
  toggleGroup,
  reset,
} = useFilters();

const SEPARATOR = " · ";

// The model counts edges per kind; a group sums the kinds it is made of.
const EDGE_KINDS = Object.keys(model.edgeCounts).filter(
  (kind): kind is EdgeKind => kind in model.edgeCounts,
);

function countGroup(group: EdgeGroup): number {
  let count = 0;
  for (const kind of EDGE_KINDS) {
    if (EDGE_META[kind].group === group) count += model.edgeCounts[kind];
  }
  return count;
}

// The writes say which verbs they are made of; "unclear" says why it matters. A group the report
// has no edge of says so, rather than looking switched off.
function groupNote(group: EdgeGroup): undefined | string {
  const parts: string[] = [];
  if (group === "writes") {
    for (const kind of WRITE_KINDS) {
      parts.push(
        t("filtersVerbCount", {
          verb: t(EDGE_META[kind].verbKey),
          count: model.edgeCounts[kind],
        }),
      );
    }
  }
  if (group === "unclear") parts.push(t("filtersUnclearNote"));
  if (countGroup(group) === 0) parts.push(t("filtersNoneInReport"));
  return parts.join(SEPARATOR) || undefined;
}

const groups = FILTER_EDGE_GROUPS.map((group) => ({
  group,
  style: EDGE_GROUP_META[group].style,
  labelKey: EDGE_GROUP_META[group].labelKey,
  count: countGroup(group),
  note: groupNote(group),
}));

const disabledNote = model.disabledFlows
  ? t("filtersShowDisabledNote", { count: model.disabledFlows })
  : t("filtersNoneInReport");
</script>

<template>
  <div class="flex items-center px-2 pt-1.5 pb-1">
    <h2 class="text-body-lg font-semibold">{{ t("uiFilters") }}</h2>
    <Button variant="ghost" size="xs" class="ml-auto" :disabled="!activeCount" @click="reset">
      {{ t("filtersReset") }}
    </Button>
  </div>

  <FilterSection :title="t('uiNodes')">
    <FilterOption
      v-for="type in ITEM_TYPES"
      :key="type"
      :label="t(NODE_META[type].pluralKey)"
      :count="model.counts[type]"
    >
      <template #control>
        <Checkbox :model-value="isTypeShown(type)" @update:model-value="toggleType(type)" />
      </template>
      <template #icon><TypeIcon :type="type" /></template>
    </FilterOption>
  </FilterSection>

  <Separator class="my-1.5" />

  <FilterSection :title="t('uiEdges')">
    <FilterOption
      v-for="{ group, style, labelKey, count, note } in groups"
      :key="group"
      :label="t(labelKey)"
      :note="note"
      :count="count"
    >
      <template #control>
        <Checkbox :model-value="isGroupShown(group)" @update:model-value="toggleGroup(group)" />
      </template>
      <template #icon><EdgeSwatch :edge-style="style" /></template>
    </FilterOption>
  </FilterSection>

  <Separator class="my-1.5" />

  <FilterSection :title="t('filtersDisplay')">
    <FilterOption :label="t('filtersShowDisabled')" :note="disabledNote">
      <template #end><Switch v-model="showDisabled" class="ml-auto" /></template>
    </FilterOption>
    <FilterOption :label="t('filtersGroupBySite')" :note="t('filtersGroupBySiteNote')">
      <template #end><Switch v-model="groupBySite" class="ml-auto" /></template>
    </FilterOption>
  </FilterSection>

  <p class="mt-1.5 border-t px-2 pt-2 pb-1 text-caption text-muted-foreground">
    {{ activeCount ? t("filtersActive", { count: activeCount }) : t("filtersNoneActive") }}
    · {{ t("filtersAppliesTo") }}
  </p>
</template>
