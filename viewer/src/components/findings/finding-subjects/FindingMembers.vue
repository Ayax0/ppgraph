<script setup lang="ts">
import type { GraphNode } from "@shared/types";

import { computed } from "vue";

import type { Finding } from "@/lib/graph";

import { EntityChip } from "@/components/entity/entity-chip";
import { findingLocation } from "@/lib/navigation";
import { useGraph } from "@/composables/useGraph";

/**
 * The members of a folded row, one chip each, each a link to its finding. Above the row's
 * covering link, so every chip opens its own finding.
 */
const props = defineProps<{
  findings: readonly Finding[];
  selectedId?: string;
}>();

const { model } = useGraph();

const members = computed(() =>
  props.findings.flatMap((finding): { finding: Finding; node: GraphNode }[] => {
    const node = model.nodes.get(finding.nodes[0] ?? "");
    return node ? [{ finding, node }] : [];
  }),
);
</script>

<template>
  <EntityChip
    v-for="{ finding, node } in members"
    :key="finding.id"
    :node="node"
    :count="finding.kind === 'sharedSource' ? node.usedBy?.length : undefined"
    :selected="finding.id === selectedId"
    :to="findingLocation(finding.id)"
    class="relative z-1"
  />
</template>
