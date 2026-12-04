<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { computed } from "vue";

import type { SearchHit } from "@/lib/graph";

import { cn } from "@/lib/utils";

const props = defineProps<{
  label: string;
  /** Where the query sits in the label; shown bold and underlined. */
  match?: SearchHit["match"];
  /** What it is and where it sits, one line. */
  description?: string;
  class?: HTMLAttributes["class"];
}>();

const parts = computed(() => {
  const { label, match } = props;
  if (!match) return { before: label, hit: "", after: "" };
  return {
    before: label.slice(0, match.start),
    hit: label.slice(match.start, match.end),
    after: label.slice(match.end),
  };
});
</script>

<template>
  <span :class="cn('flex min-w-0 items-center gap-2.5', props.class)">
    <!-- The marker: a node type's tile, or the solution marker. -->
    <slot name="icon" />
    <span class="flex min-w-0 flex-col">
      <span class="truncate text-body font-medium">
        {{ parts.before
        }}<mark
          v-if="parts.hit"
          class="bg-transparent font-bold text-inherit underline underline-offset-2"
          >{{ parts.hit }}</mark
        >{{ parts.after }}
      </span>
      <span v-if="description" class="truncate text-caption text-muted-foreground">
        {{ description }}
      </span>
    </span>
  </span>
</template>
