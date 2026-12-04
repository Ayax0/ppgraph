<script setup lang="ts">
import type { HTMLAttributes, Component } from "vue";

import { Info } from "@lucide/vue";

import { cn } from "@/lib/utils";

const props = withDefaults(
  defineProps<{
    icon?: Component;
    class?: HTMLAttributes["class"];
  }>(),
  { icon: () => Info },
);
</script>

<template>
  <div
    :class="
      cn(
        'flex w-full max-w-[392px] items-start gap-2.5 rounded-lg border border-surface-border bg-card px-3 py-[9px] text-xs text-card-foreground shadow-xs',
        props.class,
      )
    "
  >
    <component
      :is="icon"
      class="mt-px size-3.5 shrink-0 text-muted-foreground"
      aria-hidden="true"
    />
    <p class="min-w-0">
      <slot />
    </p>
  </div>
</template>
