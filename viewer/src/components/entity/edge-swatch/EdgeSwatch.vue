<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { computed } from "vue";

import type { EdgeStyle } from "@/lib/meta";

import { STROKE } from "@/lib/meta";
import { cn } from "@/lib/utils";

import { edgeToneVariants, HIGHLIGHT_WIDTH } from ".";

const props = defineProps<{
  edgeStyle: EdgeStyle;
  /** Drawn like a highlighted path on the canvas: thicker, solid. */
  highlighted?: boolean;
  class?: HTMLAttributes["class"];
}>();

const spec = computed(() => STROKE[props.edgeStyle]);

// The line stops where its end mark begins, as on the canvas.
const LINE_END = { arrow: 24, bar: 26, none: 29 } as const;
</script>

<template>
  <svg
    width="30"
    height="10"
    viewBox="0 0 30 10"
    aria-hidden="true"
    :class="cn('shrink-0 overflow-visible', edgeToneVariants({ tone: spec.tone }), props.class)"
  >
    <path
      :d="`M1 5H${LINE_END[spec.marker]}`"
      fill="none"
      stroke="currentColor"
      :stroke-width="highlighted ? HIGHLIGHT_WIDTH : spec.width"
      :stroke-dasharray="highlighted ? undefined : spec.dash"
    />
    <path v-if="spec.marker === 'arrow'" d="M23 1 L29 5 L23 9z" fill="currentColor" />
    <path
      v-else-if="spec.marker === 'bar'"
      d="M27 0.5V9.5"
      stroke="currentColor"
      stroke-width="2.2"
    />
  </svg>
</template>
