<script setup lang="ts">
import { computed } from "vue";

import type { Cascade } from "@/lib/graph";

import { SectionCollapsible } from "@/components/common/section-collapsible";
import { AnswerHeading } from "@/components/inspector/answer-card";
import { EntityChip } from "@/components/entity/entity-chip";
import { useNavigation } from "@/composables/useNavigation";
import { useGraph } from "@/composables/useGraph";
import { useT } from "@/composables/useT";

/** The flows a write sets off, stage by stage: the cascade on the canvas as a list. */
const props = defineProps<{
  cascade: Cascade;
}>();

const { model } = useGraph();
const navigation = useNavigation();
const t = useT();

const stages = computed(() => {
  const items = new Map(props.cascade.nodes.map((item) => [item.id, item]));
  return props.cascade.columns.flatMap((column) => {
    if (column.stage === null) return [];
    // A flow the change does not start (skipped) belongs to the canvas' footnote, not the chain.
    const ids = column.items.flatMap((id) => {
      const item = items.get(id);
      return item?.role === "flow" && !item.skipped ? [item.nodeId] : [];
    });
    const nodes = [...new Set(ids)].flatMap((id) => model.nodes.get(id) ?? []);
    return nodes.length > 0 ? [{ stage: column.stage, nodes }] : [];
  });
});
</script>

<template>
  <SectionCollapsible
    v-if="stages.length > 0"
    :title="t('uiSecCascade')"
    :count="t('inspectorFlows', { count: cascade.summary.flows })"
  >
    <div class="flex flex-col gap-3">
      <div v-for="{ stage, nodes } in stages" :key="stage" class="flex flex-col gap-1.5">
        <AnswerHeading
          :label="t('inspectorStage', { stage })"
          :note="t('inspectorFlows', { count: nodes.length })"
        />
        <div class="flex flex-wrap gap-1">
          <EntityChip
            v-for="node in nodes"
            :key="node.id"
            :node="node"
            @click="navigation.select(node.id)"
          />
        </div>
      </div>
    </div>
  </SectionCollapsible>
</template>
