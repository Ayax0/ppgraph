<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { Copy } from "@lucide/vue";

import { Badge } from "@/components/ui/badge";
import { useT } from "@/composables/useT";

const props = defineProps<{
  /** How many solutions use the same object; the canvas draws one copy per solution. */
  count: number;
  class?: HTMLAttributes["class"];
}>();

const t = useT();
</script>

<template>
  <Badge variant="outline" size="sm" :class="props.class">
    <Copy aria-hidden="true" />
    {{ t("commonSolutionCount", { count }) }}
  </Badge>
</template>
