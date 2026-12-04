<script setup lang="ts">
import type { AcceptableValue } from "reka-ui";

import { ArrowRight, Network } from "@lucide/vue";

import { ToggleGroupItem, ToggleGroup } from "@/components/ui/toggle-group";
import { useNavigation } from "@/composables/useNavigation";
import { useT } from "@/composables/useT";

import type { Lens } from ".";

import { segmentedVariants, segmentVariants } from ".";

/**
 * Kaskade · Nachbarschaft: the impact and the dependencies view of one node. Only a list or table
 * has a cascade; for anything else the lens stays on the neighbourhood.
 */
const props = defineProps<{
  nodeId: string;
  lens: Lens;
  hasCascade: boolean;
}>();

const t = useT();
const { openImpact, openDependencies } = useNavigation();

function select(value: AcceptableValue[] | AcceptableValue | undefined) {
  if (value === "cascade" && props.lens !== "cascade") openImpact(props.nodeId);
  if (value === "neighbourhood" && props.lens !== "neighbourhood") openDependencies(props.nodeId);
}
</script>

<template>
  <ToggleGroup
    type="single"
    :spacing="0.5"
    :model-value="lens"
    :aria-label="t('impactLens')"
    :class="segmentedVariants()"
    @update:model-value="select"
  >
    <ToggleGroupItem value="cascade" :disabled="!hasCascade" :class="segmentVariants()">
      <ArrowRight aria-hidden="true" />
      {{ t("impactLensCascade") }}
    </ToggleGroupItem>
    <ToggleGroupItem value="neighbourhood" :class="segmentVariants()">
      <Network aria-hidden="true" />
      {{ t("impactLensNeighbourhood") }}
    </ToggleGroupItem>
  </ToggleGroup>
</template>
