<script setup lang="ts">
import type { GraphNode } from "@shared/types";

import { FilterChip } from "@/components/filters/filter-chips";
import { EntityChip } from "@/components/entity/entity-chip";
import { useT } from "@/composables/useT";

/** The node the table is narrowed to, as a filter chip that leads back to all relations. */
defineProps<{ node: GraphNode }>();

const emit = defineEmits<{ remove: [] }>();

const t = useT();
</script>

<template>
  <FilterChip
    :remove-label="t('relationsShowAll')"
    class="max-w-80 font-normal"
    @remove="emit('remove')"
  >
    {{ t("relationsOfNode") }}
    <!-- Gives way to the label and the button: a long name (a GUID) is cut, not the chip. -->
    <EntityChip :node="node" appearance="plain" show-name class="h-5 shrink" />
  </FilterChip>
</template>
