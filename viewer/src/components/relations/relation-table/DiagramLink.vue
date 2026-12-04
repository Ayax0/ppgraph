<script setup lang="ts">
import { RouterLink } from "vue-router";
import { Network } from "@lucide/vue";

import { overviewLocation } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import { useT } from "@/composables/useT";

defineProps<{
  /** The node the overview opens with selected. */
  node: string;
}>();

const t = useT();
</script>

<template>
  <!-- Shows on the row's hover or its own focus; the row click does the same for the mouse. -->
  <Button
    as-child
    variant="ghost"
    size="icon-sm"
    class="opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100"
  >
    <RouterLink
      :to="overviewLocation(null, node)"
      :aria-label="t('relationsShowInDiagram')"
      :title="t('relationsShowInDiagram')"
    >
      <Network aria-hidden="true" />
    </RouterLink>
  </Button>
</template>
