<script setup lang="ts">
import { RelationTable } from "@/components/relations/relation-table";
import { FilterPopover } from "@/components/filters/filter-popover";
import ListLayout from "@/layouts/ListLayout.vue";
import { useT } from "@/composables/useT";

const t = useT();
</script>

<template>
  <ListLayout :title="t('shellRelations')" :description="t('relationsDescription')">
    <template #actions>
      <FilterPopover />
    </template>
    <RelationTable />
  </ListLayout>
</template>
