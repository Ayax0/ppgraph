<script setup lang="ts">
/**
 * The row floating across the top of a canvas (GraphCanvas `overlay` slot): the question on the
 * left, the lens on the right. Two boxes, not one bar, so the canvas between them stays pannable.
 */
defineSlots<{
  default?: () => unknown;
  end?: () => unknown;
}>();
</script>

<template>
  <div v-if="$slots.default" class="absolute top-3 left-4 flex max-w-[60%] items-center gap-2">
    <slot />
  </div>
  <div v-if="$slots.end" class="absolute top-3 right-4 flex items-center gap-2">
    <slot name="end" />
  </div>
</template>
