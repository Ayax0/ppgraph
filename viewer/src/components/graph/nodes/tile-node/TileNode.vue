<script setup lang="ts">
import type { NodeProps } from "@xyflow/vue";

import { computed } from "vue";

import { NODE_TYPES, NODE_META } from "@/lib/meta";
import { useT } from "@/composables/useT";

import type { TileCanvasNode } from ".";

import { toneFillVariants, SeverityMarker } from "../node-parts";
import { tileNodeVariants, TILE_DESIGN } from ".";

const props = defineProps<NodeProps<TileCanvasNode>>();

const t = useT();

// Drawn at its design size, then scaled to whatever rect the layout gave it: the far level's
// tiles are laid out large enough to read at the far threshold.
const designBox = computed(() => ({
  width: `${TILE_DESIGN.width}px`,
  height: `${TILE_DESIGN.height}px`,
  scale: (props.width ?? TILE_DESIGN.width) / TILE_DESIGN.width,
}));

const segments = computed(() =>
  NODE_TYPES.flatMap((type) => {
    const count = props.data.counts[type] ?? 0;
    return count ? [{ type, count, tone: NODE_META[type].tone }] : [];
  }),
);
</script>

<template>
  <button
    type="button"
    :title="data.title"
    :class="tileNodeVariants({ selected: data.selected, dimmed: data.dimmed })"
    :style="designBox"
  >
    <span class="line-clamp-2 pr-2.5 text-xs leading-[15px] font-semibold">
      {{ data.title }}
    </span>
    <span class="mt-auto text-caption-sm text-muted-foreground">
      {{ t("graphObjects", { count: data.objectCount }) }}
    </span>
    <span class="flex h-1.5 gap-px overflow-hidden rounded-[3px]">
      <span
        v-for="segment in segments"
        :key="segment.type"
        :class="toneFillVariants({ tone: segment.tone })"
        :style="{ flexGrow: segment.count }"
      />
    </span>
    <SeverityMarker
      v-if="data.severity"
      :severity="data.severity"
      variant="dot"
      class="absolute top-[9px] right-2 size-2 ring-0"
    />
  </button>
</template>
