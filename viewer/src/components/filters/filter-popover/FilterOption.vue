<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { cn } from "@/lib/utils";

const props = defineProps<{
  label: string;
  /** A second line under the label ("legt an 30 · ändert 36 · löscht 4"). */
  note?: string;
  count?: number;
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <!-- The whole row is the label, so a click anywhere on it toggles the control inside. -->
  <label
    :class="
      cn(
        'flex min-h-7.5 cursor-pointer items-center gap-2.25 rounded-md px-2 py-0.75 text-body',
        props.class,
      )
    "
  >
    <slot name="control" />
    <slot name="icon" />
    <span class="flex min-w-0 flex-col">
      <span>{{ label }}</span>
      <span v-if="note" class="text-caption text-muted-foreground">{{ note }}</span>
    </span>
    <span v-if="count !== undefined" class="ml-auto text-xs text-muted-foreground tabular-nums">
      {{ count }}
    </span>
    <slot name="end" />
  </label>
</template>
