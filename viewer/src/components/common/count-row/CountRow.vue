<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";
import type { HTMLAttributes } from "vue";

import { RouterLink } from "vue-router";
import { computed } from "vue";

import { cn } from "@/lib/utils";

import type { CountRowCountVariants } from ".";

import { countRowCountVariants, countRowVariants } from ".";

const props = defineProps<{
  label: string;
  /** Quiet text after the label ("1 deaktiviert"). */
  note?: string;
  count?: number | string;
  emphasis?: CountRowCountVariants["emphasis"];
  /** A link; otherwise a click listener makes the row a button, and without either it is text. */
  to?: RouteLocationRaw;
  onClick?: (event: MouseEvent) => void;
  class?: HTMLAttributes["class"];
}>();

const tag = computed(() => {
  if (props.to) return RouterLink;
  return props.onClick ? "button" : "div";
});
const isInteractive = computed(() => tag.value !== "div");
</script>

<template>
  <component
    :is="tag"
    :to="to"
    :type="tag === 'button' ? 'button' : undefined"
    :class="cn(countRowVariants({ interactive: isInteractive }), props.class)"
    @click="onClick"
  >
    <slot name="icon" />
    <span class="truncate">{{ label }}</span>
    <span v-if="note" class="shrink-0 text-xs whitespace-nowrap text-muted-foreground">
      {{ note }}
    </span>
    <span v-if="count !== undefined" :class="countRowCountVariants({ emphasis })">
      {{ count }}
    </span>
  </component>
</template>
