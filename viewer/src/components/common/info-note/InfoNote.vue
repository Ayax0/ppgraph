<script setup lang="ts">
import type { HTMLAttributes, Component } from "vue";

import { Info } from "@lucide/vue";

import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

const props = withDefaults(
  defineProps<{
    icon?: Component;
    /** Marks a limit of the report that new collected data would lift. */
    needsNewData?: boolean;
    class?: HTMLAttributes["class"];
  }>(),
  { icon: () => Info },
);

const t = useT();
</script>

<template>
  <div
    :class="cn('flex items-start gap-2 text-xs leading-[1.45] text-muted-foreground', props.class)"
  >
    <component :is="icon" class="mt-px size-3.5 shrink-0" aria-hidden="true" />
    <p>
      <slot />
      <span
        v-if="needsNewData"
        class="ml-1 inline-flex h-4.5 items-center rounded-full bg-muted px-1.5 align-middle text-caption-sm font-medium whitespace-nowrap text-foreground"
      >
        {{ t("commonNeedsNewData") }}
      </span>
    </p>
  </div>
</template>
