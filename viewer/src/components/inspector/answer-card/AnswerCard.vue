<script setup lang="ts">
import type { HTMLAttributes, Component } from "vue";

import { cn } from "@/lib/utils";

const props = defineProps<{
  /** The question the card answers; without it the card is a plain box of facts. */
  title?: string;
  icon?: Component;
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <section
    :class="
      cn(
        'flex flex-col gap-2.5 rounded-lg border bg-card p-3 text-body-sm leading-normal text-card-foreground',
        props.class,
      )
    "
  >
    <h3 v-if="title" class="flex items-center gap-1.5 text-body font-semibold">
      <component :is="icon" v-if="icon" class="size-3.75 shrink-0" aria-hidden="true" />
      <span>{{ title }}</span>
    </h3>
    <slot />
  </section>
</template>
