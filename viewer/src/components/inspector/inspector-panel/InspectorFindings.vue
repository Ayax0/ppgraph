<script setup lang="ts">
import type { GraphNode } from "@shared/types";

import { ChevronRight } from "@lucide/vue";
import { computed } from "vue";

import { useNavigation } from "@/composables/useNavigation";
import { useGraph } from "@/composables/useGraph";
import { useT } from "@/composables/useT";
import { FINDING_META } from "@/lib/meta";

import { inspectorFindingVariants } from ".";

const props = defineProps<{
  node: GraphNode;
}>();

const { model } = useGraph();
const navigation = useNavigation();
const t = useT();

// Hints (a shared list, a disabled flow) are already said by the header's badges; what needs
// action gets a line of its own.
const findings = computed(() =>
  (model.findingsByNode.get(props.node.id) ?? []).filter((finding) => finding.severity !== "info"),
);
</script>

<template>
  <div v-if="findings.length > 0" class="flex flex-col gap-1.5">
    <button
      v-for="finding in findings"
      :key="finding.id"
      type="button"
      :class="inspectorFindingVariants({ severity: finding.severity })"
      @click="navigation.openFindings(finding.id)"
    >
      <component :is="FINDING_META[finding.kind].icon" aria-hidden="true" />
      <span class="min-w-0 flex-1 truncate">{{ t(FINDING_META[finding.kind].titleKey) }}</span>
      <ChevronRight aria-hidden="true" />
    </button>
  </div>
</template>
