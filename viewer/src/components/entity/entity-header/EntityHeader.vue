<script setup lang="ts">
import type { GraphNode } from "@shared/types";
import type { HTMLAttributes } from "vue";

import { computed } from "vue";

import { SolutionCountBadge } from "@/components/entity/solution-count-badge";
import { StateBadge } from "@/components/entity/state-badge";
import { TypeIcon } from "@/components/entity/type-icon";
import { useGraph } from "@/composables/useGraph";
import { useT } from "@/composables/useT";
import { siteLabel } from "@/lib/graph";
import { NODE_META } from "@/lib/meta";
import { cn } from "@/lib/utils";

import type { EntityHeaderVariants } from ".";

import { entityHeaderSubtitleVariants, entityHeaderNameVariants } from ".";

const props = defineProps<{
  node: GraphNode;
  size?: EntityHeaderVariants["size"];
  /** Replaces the default line under the name (the list's site, the flow's solution). */
  subtitle?: string;
  class?: HTMLAttributes["class"];
}>();

/** The type icon at each header size. */
const ICON_SIZE = { default: "lg", lg: "xl" } as const;

const t = useT();
const { model } = useGraph();

const solutionCount = computed(() => props.node.solutions?.length ?? 0);

/** Where the node lives: a list on its site, a flow or an app in its solution. */
const where = computed(() => {
  const { node } = props;
  if (node.type === "list") {
    const site = siteLabel(model, node);
    return site ? t("commonSiteIs", { site }) : t("uiWithoutSite");
  }
  if (node.type === "flow" || node.type === "app") {
    return node.solutionName
      ? t("uiSolutionIs", { solution: node.solutionName })
      : t("uiNoNamedSolution");
  }
  return undefined;
});
</script>

<template>
  <div :class="cn('flex min-w-0 items-start gap-2.5', props.class)">
    <TypeIcon :type="node.type" :size="ICON_SIZE[size ?? 'default']" />
    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap items-center gap-1.5">
        <span class="text-xs text-muted-foreground">{{ t(NODE_META[node.type].labelKey) }}</span>
        <SolutionCountBadge v-if="solutionCount > 1" :count="solutionCount" />
        <StateBadge v-if="node.type === 'flow'" :state="node.state" :managed="node.managed" />
      </div>
      <h2 :class="entityHeaderNameVariants({ size })">{{ node.label }}</h2>
      <p v-if="subtitle ?? where" :class="entityHeaderSubtitleVariants({ size })">
        {{ subtitle ?? where }}
      </p>
    </div>
    <!-- Actions on the right, such as the inspector's close button. -->
    <slot name="actions" />
  </div>
</template>
