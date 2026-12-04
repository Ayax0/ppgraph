<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { cn } from "@/lib/utils";

import type { ConditionCodeVariants } from ".";

import { conditionCodeVariants } from ".";

const props = defineProps<{
  /** The condition exactly as the flow states it. */
  code: string;
  layout?: ConditionCodeVariants["layout"];
  overflow?: ConditionCodeVariants["overflow"];
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <code
    :class="cn(conditionCodeVariants({ layout, overflow }), props.class)"
    :title="overflow === 'truncate' ? code : undefined"
    >{{ code }}</code
  >
</template>
