<script setup lang="ts">
import type { NodeProps } from "@xyflow/vue";

import { computed } from "vue";

import { useSemanticZoom } from "@/composables/useSemanticZoom";
import { useT } from "@/composables/useT";
import { NODE_META } from "@/lib/meta";
import { cn } from "@/lib/utils";

import type { ChipCanvasNode } from ".";

import { toneFillVariants, SeverityMarker, barVariants } from "../node-parts";
import { useCanvas } from "../../graph-canvas/context";
import { chipNodeVariants, LABEL_ALL_FROM } from ".";

const props = defineProps<NodeProps<ChipCanvasNode>>();

const t = useT();
const level = useSemanticZoom();
const canvas = useCanvas();

const tone = computed(() => NODE_META[props.data.type].tone);
// At the compact level only the selection keeps a label (unless there is room for all); every
// other list is a bar, as the flows and apps are.
const isLabelled = computed(() => {
  if (level.value === "detail") return true;
  if (level.value === "far") return false;
  if (props.data.selected) return true;
  return Boolean(props.data.labelled) && canvas.zoom.value >= LABEL_ALL_FROM;
});
// Read only by labelled chips below detail, so zooming re-renders just those.
const counterScale = computed(() =>
  level.value === "detail" ? undefined : { scale: 1 / canvas.zoom.value },
);
</script>

<template>
  <button
    v-if="isLabelled"
    type="button"
    :title="data.label"
    :class="
      cn(
        chipNodeVariants({
          unresolved: data.unresolved,
          selected: data.selected,
          related: data.related && level !== 'detail',
          dimmed: data.dimmed,
          counterScaled: level !== 'detail',
        }),
      )
    "
    :style="counterScale"
  >
    <span :class="cn('size-2 shrink-0 rounded-[1.5px]', toneFillVariants({ tone }))" />
    <span class="truncate">{{ data.label }}</span>
    <span
      v-if="data.count"
      :title="t('graphRelations', { count: data.count })"
      class="text-caption-xs font-normal text-muted-foreground tabular-nums"
    >
      {{ data.count }}
    </span>
    <SeverityMarker
      v-if="data.severity"
      :severity="data.severity"
      variant="dot"
      class="absolute -top-1 -left-1"
    />
  </button>
  <button
    v-else
    type="button"
    :title="data.label"
    :aria-label="data.label"
    class="relative flex size-full items-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
  >
    <span
      :class="
        cn(
          toneFillVariants({ tone }),
          barVariants({ selected: data.selected || data.related, dimmed: data.dimmed }),
        )
      "
    />
    <SeverityMarker
      v-if="data.severity"
      :severity="data.severity"
      variant="dot"
      class="absolute top-[30%] -right-1 -translate-y-1/2"
    />
  </button>
</template>
