<script setup lang="ts">
import { getSmoothStepPath, Position } from "@xyflow/vue";
import { computed } from "vue";

import type { Rect } from "@/lib/layout/geometry";

import { edgeToneVariants, HIGHLIGHT_WIDTH } from "@/components/entity/edge-swatch";
import { useT } from "@/composables/useT";
import { STROKE } from "@/lib/meta";
import { cn } from "@/lib/utils";

import type { RelationEdgeData } from ".";

import { useCanvas } from "../../graph-canvas/context";
import { relationEdgeVariants, BUNDLE_WIDTH } from ".";
import { EdgeLabel } from "../edge-label";

const props = defineProps<{
  data: RelationEdgeData;
  /** The two nodes, in diagram coordinates. */
  from: Rect;
  to: Rect;
}>();

const t = useT();
const canvas = useCanvas();

const spec = computed(() => STROKE[props.data.style]);
const count = computed(() => props.data.count ?? 1);

// Right side of the source to the left side of the target, as the layouts route.
const fallback = computed(() =>
  getSmoothStepPath({
    sourceX: props.from.x + props.from.width,
    sourceY: props.from.y + props.from.height / 2,
    sourcePosition: Position.Right,
    targetX: props.to.x,
    targetY: props.to.y + props.to.height / 2,
    targetPosition: Position.Left,
  }),
);

const path = computed(() => props.data.path ?? fallback.value[0]);

const width = computed(() => {
  if (props.data.highlighted) return HIGHLIGHT_WIDTH;
  return count.value > 1 ? Math.max(spec.value.width, BUNDLE_WIDTH) : spec.value.width;
});

const markerEnd = computed(() => {
  const { marker, tone } = spec.value;
  return marker === "none" ? undefined : canvas.markerUrl(marker, tone);
});

const label = computed(() => {
  if (props.data.label) return props.data.label;
  return count.value > 1 ? t("graphEdgeCount", { count: count.value }) : undefined;
});

const labelAt = computed(() => {
  if (props.data.labelAt) return props.data.labelAt;
  const [, x, y] = fallback.value;
  return { x, y };
});
</script>

<template>
  <g
    :class="
      cn(edgeToneVariants({ tone: spec.tone }), relationEdgeVariants({ dimmed: data.dimmed }))
    "
  >
    <path
      :d="path"
      fill="none"
      stroke="currentColor"
      :stroke-width="width"
      :stroke-dasharray="data.highlighted ? undefined : spec.dash"
      :marker-end="markerEnd"
    />
  </g>
  <EdgeLabel
    v-if="label"
    :at="labelAt"
    :text="label"
    :title="data.title"
    :highlighted="data.highlighted"
    :dimmed="data.dimmed"
  />
</template>
