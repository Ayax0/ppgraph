<script setup lang="ts">
import { RouterLink } from "vue-router";
import { computed } from "vue";

import type { CascadeOutside } from "@/lib/graph";

import { CanvasNote } from "@/components/graph/canvas-note";
import { dependenciesLocation } from "@/lib/navigation";
import { useT } from "@/composables/useT";

/**
 * Below the cascade: what touches the node without being part of it ("2 Schreibzugriffe ohne
 * Trigger, 1 Lesezugriff, 1 Canvas App"), and the way to the view that shows it.
 */
const props = defineProps<{
  nodeId: string;
  outside: CascadeOutside;
}>();

const t = useT();

const summary = computed(() => {
  const { writers, unclear, readers, apps } = props.outside;
  const parts = [
    writers.length && t("impactOutsideWriters", { count: writers.length }),
    unclear.length && t("impactOutsideUnclear", { count: unclear.length }),
    readers.length && t("impactOutsideReaders", { count: readers.length }),
    apps.length && t("countApps", { count: apps.length }),
  ].filter((part) => typeof part === "string");
  return parts.length ? `${parts.join(", ")}.` : t("impactOutsideNone");
});
</script>

<template>
  <CanvasNote>
    <strong class="font-semibold">{{ t("impactOutside") }}</strong>
    {{ " " }}
    <span class="text-muted-foreground">{{ summary }}</span>
    {{ " " }}
    <RouterLink
      :to="dependenciesLocation(nodeId)"
      class="rounded-sm font-medium text-foreground underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {{ t("impactShowNeighbourhood") }}
    </RouterLink>
  </CanvasNote>
</template>
