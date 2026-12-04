<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { computed } from "vue";

import type { CascadePathStep, CascadeEnd } from "@/lib/graph";
import type { TranslationKey } from "@/composables/useT";
import type { ImpactVerb } from "@/lib/meta";

import { ConditionCode } from "@/components/entity/condition-code";
import { EntityChip } from "@/components/entity/entity-chip";
import { useGraph } from "@/composables/useGraph";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/composables/useT";
import { EDGE_META } from "@/lib/meta";
import { cn } from "@/lib/utils";

const props = defineProps<{
  /** From `cascadePath`: the changed list or table first, the chosen item last. */
  steps: readonly CascadePathStep[];
  /** The change at the start of the path ("wird geändert"). */
  verb: ImpactVerb;
  class?: HTMLAttributes["class"];
}>();

const { model } = useGraph();
const t = useT();

const START_KEYS: Record<ImpactVerb, TranslationKey> = {
  create: "inspectorPathCreate",
  update: "inspectorPathUpdate",
  delete: "inspectorPathDelete",
};

const END_KEYS: Record<CascadeEnd, TranslationKey> = {
  cycle: "uiBackInChain",
  noTrigger: "uiStartsNothing",
  notRefired: "inspectorEndNotRefired",
};

const rows = computed(() =>
  props.steps.flatMap(({ item, kinds }, index) => {
    const node = model.nodes.get(item.nodeId);
    if (!node) return [];
    return {
      id: item.id,
      node,
      how:
        index === 0
          ? t(START_KEYS[props.verb])
          : kinds.map((kind) => t(EDGE_META[kind].verbKey)).join(" · "),
      conditions: item.role === "flow" ? item.conditions : [],
      end: item.role === "target" && item.end ? END_KEYS[item.end] : null,
    };
  }),
);
</script>

<template>
  <ol :class="cn('flex flex-col', props.class)">
    <li v-for="row in rows" :key="row.id" class="group/step flex min-w-0 gap-2.5">
      <!-- The rail: a dot per step, a line on to the next one. -->
      <span class="flex w-4 shrink-0 flex-col items-center" aria-hidden="true">
        <span class="mt-1 size-2.25 shrink-0 rounded-full bg-foreground" />
        <span class="mt-0.75 -mb-px w-0.5 flex-1 bg-foreground/85 group-last/step:hidden" />
      </span>
      <span class="flex min-w-0 flex-col items-start gap-0.75 pb-2.5 group-last/step:pb-0">
        <span class="text-caption text-muted-foreground">{{ row.how }}</span>
        <span class="flex max-w-full flex-wrap items-center gap-1.5">
          <EntityChip :node="row.node" />
          <Badge v-if="row.end" variant="secondary" size="sm">{{ t(row.end) }}</Badge>
        </span>
        <span
          v-if="row.conditions.length"
          class="flex flex-wrap items-center gap-1 text-caption text-muted-foreground"
        >
          {{ t("uiOnlyIf") }}
          <ConditionCode v-for="condition in row.conditions" :key="condition" :code="condition" />
        </span>
      </span>
    </li>
  </ol>
</template>
