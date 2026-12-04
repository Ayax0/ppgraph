<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { cn } from "@/lib/utils";

const props = defineProps<{
  label: string;
  /** Quiet, on the right: "7 Flows", "4 Schritte". */
  note?: string;
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <!-- A group inside an answer card ("Schreiben hinein", "Ausgewählter Pfad"). -->
  <h4 :class="cn('flex items-center gap-2 text-xs font-medium', props.class)">
    <span class="truncate">{{ label }}</span>
    <span v-if="note" class="ml-auto shrink-0 font-normal text-muted-foreground">{{ note }}</span>
  </h4>
</template>
