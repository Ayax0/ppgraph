<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { ChevronRight } from "@lucide/vue";

import { CollapsibleTrigger, CollapsibleContent, Collapsible } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

/**
 * An inspector section: a rule above, a header that opens it. The first one under a heading drops
 * the rule with `class="border-t-0"`.
 */
const props = defineProps<{
  title: string;
  /** Right-aligned, quiet: a number or a short phrase ("13 Flows"). */
  count?: number | string;
  class?: HTMLAttributes["class"];
}>();

/** Bind it to control the section; pass `:open="true"` alone to start it open. */
const open = defineModel<boolean>("open", { default: false });
</script>

<template>
  <Collapsible v-model:open="open" :class="cn('border-t', props.class)">
    <CollapsibleTrigger
      class="group/section flex h-9 w-full items-center gap-2 text-left text-body font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <ChevronRight
        class="size-3.75 shrink-0 text-muted-foreground transition-transform group-data-[state=open]/section:rotate-90"
        aria-hidden="true"
      />
      <span class="truncate">{{ title }}</span>
      <span
        v-if="count !== undefined"
        class="ml-auto shrink-0 text-xs font-normal text-muted-foreground tabular-nums"
      >
        {{ count }}
      </span>
    </CollapsibleTrigger>
    <CollapsibleContent class="pb-3">
      <slot />
    </CollapsibleContent>
  </Collapsible>
</template>
