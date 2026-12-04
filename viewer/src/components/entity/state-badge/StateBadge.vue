<script setup lang="ts">
import type { FlowState } from "@shared/types";
import type { HTMLAttributes } from "vue";

import { computed } from "vue";

import type { TranslationKey } from "@/composables/useT";

import { Badge } from "@/components/ui/badge";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

import { stateDotVariants } from ".";

const props = defineProps<{
  /** A flow's state as the graph has it; missing means the platform did not say. */
  state?: FlowState | null;
  /** Part of a managed solution: changed only by importing a new version. */
  managed?: boolean;
  class?: HTMLAttributes["class"];
}>();

const t = useT();

const LABELS: Record<FlowState, TranslationKey> = {
  enabled: "stateEnabled",
  disabled: "stateDisabled",
  unknown: "uiStatusUnknown",
};

const state = computed(() => props.state ?? "unknown");
</script>

<template>
  <span :class="cn('inline-flex items-center gap-1', props.class)">
    <Badge variant="outline" size="sm">
      <span :class="stateDotVariants({ state })" aria-hidden="true" />
      {{ t(LABELS[state]) }}
    </Badge>
    <Badge v-if="managed" variant="secondary" size="sm">{{ t("repManaged") }}</Badge>
  </span>
</template>
