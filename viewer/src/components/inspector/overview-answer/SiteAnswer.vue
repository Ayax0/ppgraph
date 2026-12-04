<script setup lang="ts">
import type { GraphNode } from "@shared/types";

import { computed } from "vue";

import { AnswerCard, FactLine } from "@/components/inspector/answer-card";
import { EntityChip } from "@/components/entity/entity-chip";
import { useNavigation } from "@/composables/useNavigation";
import { useGraph } from "@/composables/useGraph";

/** A site on the overview: the lists of it the report knows. */
const props = defineProps<{
  node: GraphNode;
}>();

const { model } = useGraph();
const navigation = useNavigation();

const lists = computed(() =>
  (model.outgoing.get(props.node.id) ?? [])
    .filter((edge) => edge.kind === "contains")
    .flatMap((edge) => model.nodes.get(edge.to) ?? []),
);
</script>

<template>
  <AnswerCard>
    <FactLine
      v-if="lists.length > 0"
      :facts="[{ key: 'inspectorFactLists', count: lists.length }]"
    />
    <FactLine v-else :facts="[{ key: 'inspectorFactNone' }]" />
    <div v-if="lists.length > 0" class="flex flex-wrap gap-1">
      <EntityChip
        v-for="list in lists"
        :key="list.id"
        :node="list"
        @click="navigation.select(list.id)"
      />
    </div>
  </AnswerCard>
</template>
