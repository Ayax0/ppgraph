<script setup lang="ts">
import type { HTMLAttributes, Component } from "vue";
import type { RouteLocationRaw } from "vue-router";

import { RouterLink } from "vue-router";

import { IconTile } from "@/components/common/icon-tile";
import { cn } from "@/lib/utils";

const props = defineProps<{
  icon: Component;
  question: string;
  /** What the reader picks next ("Liste oder Tabelle wählen"). */
  hint?: string;
  /** A link; otherwise a button that emits `click`. */
  to?: RouteLocationRaw;
  onClick?: (event: MouseEvent) => void;
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <component
    :is="to ? RouterLink : 'button'"
    :to="to"
    :type="to ? undefined : 'button'"
    :class="
      cn(
        'flex w-full items-center gap-2.5 rounded-lg px-2 py-1.75 text-left outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50',
        props.class,
      )
    "
    @click="onClick"
  >
    <IconTile tone="muted" size="md">
      <component :is="icon" />
    </IconTile>
    <span class="flex min-w-0 flex-col">
      <span class="text-body-sm font-medium">{{ question }}</span>
      <span v-if="hint" class="text-caption text-muted-foreground">{{ hint }}</span>
    </span>
  </component>
</template>
