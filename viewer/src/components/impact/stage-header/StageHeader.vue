<script setup lang="ts">
import type { Viewport } from "@xyflow/vue";

import { ChevronRight } from "@lucide/vue";
import { computed } from "vue";

import { useT } from "@/composables/useT";

import type { StageColumn } from ".";

import { stageLabelVariants } from ".";

/**
 * The bar above the cascade naming its columns ("Geändert · Stufe 1 · 10 Flows · schreiben in"),
 * each label over its column as the view pans and zooms. The first column reaching past the
 * right edge becomes a button there that pans to it.
 */
const props = defineProps<{
  columns: StageColumn[];
  viewport: Viewport;
  /** The canvas width on screen. */
  width: number;
}>();

const emit = defineEmits<{ reveal: [index: number] }>();

const t = useT();

const placed = computed(() =>
  props.columns.map((column, index) => ({
    ...column,
    index,
    left: column.x * props.viewport.zoom + props.viewport.x,
  })),
);
const next = computed(() =>
  placed.value.find((column) => column.left + column.width * props.viewport.zoom > props.width),
);
const shown = computed(() => placed.value.slice(0, next.value?.index));
</script>

<template>
  <div class="absolute inset-x-0 top-[52px] flex h-[30px] border-y bg-background text-xs">
    <!-- Ends where the pan button starts, so a label runs into an ellipsis there, not under it. -->
    <div class="relative min-w-0 flex-1 overflow-hidden">
      <span
        v-for="column in shown"
        :key="column.index"
        :class="stageLabelVariants({ stage: column.isStage })"
        :style="{
          left: `${column.left}px`,
          maxWidth: `min(${column.width * viewport.zoom}px, 100% - ${column.left}px)`,
        }"
      >
        {{ column.label }}
      </span>
    </div>
    <button
      v-if="next"
      type="button"
      :aria-label="t('impactColumnPan', { label: next.label })"
      class="flex shrink-0 items-center gap-1 pr-3 pl-2 font-semibold text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
      @click="emit('reveal', next.index)"
    >
      {{ next.short }}
      <ChevronRight class="size-3.5" aria-hidden="true" />
    </button>
  </div>
</template>
