<script setup lang="ts">
import { EmphasisText } from "@/components/common/emphasis-text";
import { useT } from "@/composables/useT";

import type { Fact } from ".";

defineProps<{
  /** In reading order; the line is empty-safe, the caller decides what to leave out. */
  facts: readonly Fact[];
}>();

const t = useT();
</script>

<template>
  <!-- "triggert 11 Flows · 12 schreiben hinein": the node summed up as the canvas tooltip does. -->
  <p>
    <template v-for="(fact, index) in facts" :key="fact.key">
      <span v-if="index > 0" class="text-muted-foreground" aria-hidden="true"> · </span>
      <EmphasisText :text="t(fact.key, { count: fact.count ?? 0 })" />
    </template>
  </p>
</template>
