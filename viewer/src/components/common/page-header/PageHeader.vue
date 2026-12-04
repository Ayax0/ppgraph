<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { cn } from "@/lib/utils";

const props = defineProps<{
  title: string;
  description?: string;
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <!--
    The heading of a list page (Befunde, Beziehungen); canvas pages have none. No line beneath:
    content that needs one (the findings' panes) draws it, a table's toolbar does without.
  -->
  <div :class="cn('px-6 pt-4.5 pb-3.5', props.class)">
    <h1 class="text-title font-semibold tracking-tight">{{ title }}</h1>
    <p v-if="description" class="text-body text-muted-foreground">{{ description }}</p>
  </div>
</template>
