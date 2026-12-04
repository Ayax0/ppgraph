<script setup lang="ts">
import type { GraphNode } from "@shared/types";

import { RotateCw } from "@lucide/vue";
import { computed } from "vue";

import type { Finding } from "@/lib/graph";

import { EntityChip } from "@/components/entity/entity-chip";
import { useGraph } from "@/composables/useGraph";
import { useT } from "@/composables/useT";

/** What a finding involves, as chips: a self-trigger as "flow ↻ list", the others with a note. */
const props = defineProps<{ finding: Finding }>();

const t = useT();
const { model } = useGraph();

const nodes = computed(() =>
  props.finding.nodes.flatMap((id): GraphNode[] => {
    const node = model.nodes.get(id);
    return node ? [node] : [];
  }),
);

const isLoop = computed(
  () =>
    props.finding.kind === "unguardedSelfTrigger" || props.finding.kind === "guardedSelfTrigger",
);

const note = computed(() => {
  const [subject] = nodes.value;
  if (props.finding.kind === "deadTrigger") return t("findingsDeadTriggerNote");
  if (props.finding.kind !== "unresolvedList") return undefined;
  return subject?.envVar
    ? t("findingsUnresolvedViaVar", { envVar: subject.envVar })
    : t("findingsUnresolvedLiteral");
});

/** A shared list or table counts the solutions it is drawn in. */
const countOf = (node: GraphNode): undefined | number =>
  props.finding.kind === "sharedSource" ? node.usedBy?.length : undefined;
</script>

<template>
  <template v-for="(node, index) in nodes" :key="node.id">
    <RotateCw
      v-if="isLoop && index > 0"
      class="size-3.5 shrink-0 text-muted-foreground"
      role="img"
      :aria-label="t('findingsWritesBack')"
    />
    <!-- An unresolved list keeps its name: the GUID is what the finding is about. -->
    <EntityChip
      :node="node"
      :count="countOf(node)"
      :variant="finding.kind === 'unresolvedList' ? 'default' : undefined"
    />
  </template>
  <span v-if="note" class="text-muted-foreground">{{ note }}</span>
</template>
