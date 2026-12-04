<script setup lang="ts">
import { ConditionCode } from "@/components/entity/condition-code";

defineProps<{
  conditions: readonly string[];
  actions: readonly string[];
}>();
</script>

<template>
  <!-- Conditions as code; the flow's action names quieter after them. One line, cut off. -->
  <span class="flex min-w-0 items-center gap-1.5">
    <ConditionCode
      v-for="condition in conditions"
      :key="condition"
      :code="condition"
      overflow="truncate"
    />
    <span
      v-if="actions.length"
      class="truncate font-mono text-caption text-muted-foreground"
      :title="actions.join('\n')"
    >
      {{ actions.join(", ") }}
    </span>
  </span>
</template>
