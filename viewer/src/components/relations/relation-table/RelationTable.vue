<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { SearchX, Search } from "@lucide/vue";
import { computed, ref } from "vue";

import type { RelationRow } from "@/lib/graph";

import { InputGroupAddon, InputGroupInput, InputGroup } from "@/components/ui/input-group";
import { relationRows, filterRows, listedRows, rowSubject, searchRows } from "@/lib/graph";
import { DataTable } from "@/components/relations/data-table";
import { EmptyState } from "@/components/common/empty-state";
import { useNavigation } from "@/composables/useNavigation";
import { useFilters } from "@/composables/useFilters";
import { useGraph } from "@/composables/useGraph";
import { collator } from "@/lib/graph/util";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

import { relationColumns } from "./columns";
import NodeScope from "./NodeScope.vue";

/**
 * Every edge as a row, narrowed by the page's filters (the same as the diagram's), the route's
 * node and a search, sortable by any column. A row opens its node in the diagram.
 */
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const t = useT();
const { model, locale } = useGraph();
const { hiddenTypes, hiddenGroups, showDisabled, groupBySite, activeCount } = useFilters();
const { openOverview, openRelations, selectedId } = useNavigation();

const all = relationRows(model);
const columns = relationColumns(t, collator(locale).compare);
const query = ref("");

const focus = computed(() => (selectedId.value ? model.nodes.get(selectedId.value) : undefined));
// Narrowed to one node, the table shows all of its relations, the site that holds it included.
const showContains = computed(() => !groupBySite.value || Boolean(focus.value));
const listed = computed(() => listedRows(all, showContains.value, focus.value?.id));
const filtered = computed(() =>
  filterRows(all, {
    hiddenTypes: hiddenTypes.value,
    hiddenGroups: hiddenGroups.value,
    showDisabled: showDisabled.value,
    showContains: showContains.value,
    node: focus.value?.id,
  }),
);
const rows = computed(() => searchRows(filtered.value, query.value));

/** "138 Beziehungen · ohne «Site enthält Liste»", or "12 von 138 Beziehungen · 2 Filter aktiv". */
const summary = computed(() => {
  const count = listed.value.length;
  const shown = rows.value.length;
  // Grouping by site is the default, not a filter the reader set; it has its own note.
  const filters = activeCount.value - Number(!groupBySite.value);
  return [
    shown === count ? t("relationsCount", { count }) : t("relationsShown", { shown, count }),
    showContains.value ? undefined : t("relationsWithoutContains"),
    filters > 0 ? t("relationsFiltersActive", { count: filters }) : undefined,
  ]
    .filter(Boolean)
    .join(" · ");
});

const rowId = (row: RelationRow) => row.id;
const openRow = (row: RelationRow) => openOverview(null, rowSubject(row));
</script>

<template>
  <!-- The relations page's body: it fills the page below the heading, aligned with it. -->
  <div :class="cn('flex min-h-0 flex-1 flex-col gap-3.5 px-6 pb-6', props.class)">
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <InputGroup class="h-8 w-70 bg-background">
        <InputGroupInput
          v-model="query"
          type="search"
          :placeholder="t('relationsSearch')"
          :aria-label="t('relationsSearch')"
          class="text-body"
        />
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
      </InputGroup>
      <NodeScope v-if="focus" :node="focus" @remove="openRelations()" />
      <p class="ml-auto text-body text-muted-foreground" aria-live="polite">{{ summary }}</p>
    </div>
    <DataTable
      class="min-h-0 flex-1"
      :columns="columns"
      :data="rows"
      :row-id="rowId"
      :initial-sorting="[{ id: 'from', desc: false }]"
      :on-row-click="openRow"
    >
      <template #empty>
        <EmptyState
          size="compact"
          :icon="SearchX"
          :title="t('relationsEmpty')"
          :description="t('relationsEmptyText')"
        />
      </template>
    </DataTable>
  </div>
</template>
