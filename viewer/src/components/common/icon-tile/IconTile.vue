<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { cn } from "@/lib/utils";

import type { IconTileVariants } from ".";

import { iconTileVariants } from ".";

const props = defineProps<{
  tone?: IconTileVariants["tone"];
  size?: IconTileVariants["size"];
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <!-- Decoration: the text next to the tile always says what it stands for. -->
  <span :class="cn(iconTileVariants({ tone, size }), props.class)" aria-hidden="true">
    <slot />
  </span>
</template>
