<script setup lang="ts">
import { getStraightPath } from "@xyflow/vue";
import { computed } from "vue";

import type { Rect } from "@/lib/layout/geometry";

import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

import type { AggregateEdgeData } from ".";

import { aggregateEdgeVariants, aggregateWidth } from ".";
import { EdgeLabel } from "../edge-label";

const props = defineProps<{
  data: AggregateEdgeData;
  /** The two nodes, in diagram coordinates. */
  from: Rect;
  to: Rect;
}>();

const t = useT();

const fallback = computed(() =>
  getStraightPath({
    sourceX: props.from.x + props.from.width,
    sourceY: props.from.y + props.from.height / 2,
    targetX: props.to.x,
    targetY: props.to.y + props.to.height / 2,
  }),
);

const path = computed(() => props.data.path ?? fallback.value[0]);

const labelAt = computed(() => {
  if (props.data.labelAt) return props.data.labelAt;
  const [, x, y] = fallback.value;
  return { x, y };
});
</script>

<template>
  <path
    :d="path"
    fill="none"
    stroke="currentColor"
    stroke-linecap="round"
    :stroke-width="aggregateWidth(data.count)"
    :class="cn(aggregateEdgeVariants({ highlighted: data.highlighted, dimmed: data.dimmed }))"
  />
  <EdgeLabel
    v-if="data.highlighted"
    :at="labelAt"
    :text="String(data.count)"
    :title="t('graphRelations', { count: data.count })"
  />
</template>
