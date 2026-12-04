<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { computed } from "vue";

import type { Finding } from "@/lib/graph";

import { findingEdges, findingNodes } from "@/composables/diagram";
import { findingScene, layoutScene } from "@/lib/layout/finding";
import { GraphCanvas } from "@/components/graph/graph-canvas";
import { useGraph } from "@/composables/useGraph";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

/**
 * The finding as a picture: its node, what leads in, what it reaches, a self-trigger's write back
 * as a loop beneath. Fitted at 100 % where there is room; only to look at, so it is inert and
 * says in words what it shows.
 */
const props = defineProps<{
  finding: Finding;
  class?: HTMLAttributes["class"];
}>();

/** Room around the nodes when the canvas fits them. */
const PADDING = 16;

const t = useT();
const { model } = useGraph();

const scene = computed(() => findingScene(model, props.finding));
const layout = computed(() => layoutScene(scene.value));
const input = computed(() => ({
  model,
  finding: props.finding,
  scene: scene.value,
  layout: layout.value,
  t,
}));
const nodes = computed(() => findingNodes(input.value));
const edges = computed(() => findingEdges(input.value));

const description = computed(() =>
  t("findingsDiagram", {
    nodes: layout.value.nodes.map(({ id }) => model.nodes.get(id)?.label ?? id).join(", "),
  }),
);

// Fitted to the nodes with the loops' room added below, the canvas is exactly as tall as the
// diagram at 100 %; a narrow pane scales it down instead.
const fitPadding = computed(() => ({
  top: PADDING,
  right: PADDING,
  bottom: PADDING + layout.value.below,
  left: PADDING,
}));
const height = computed(() => layout.value.bounds.height + 2 * PADDING);
</script>

<template>
  <div :class="cn('flex flex-col gap-1.5', props.class)">
    <figure
      role="img"
      :aria-label="description"
      class="relative m-0 overflow-hidden rounded-lg border border-surface-border bg-canvas"
      :style="{ height: `${height}px` }"
    >
      <GraphCanvas
        :key="finding.id"
        :nodes="nodes"
        :edges="edges"
        :fit-padding="fitPadding"
        :minimap="false"
        :interactive="false"
        level="detail"
      />
    </figure>
    <p v-if="scene.hidden" class="text-xs text-muted-foreground">
      {{ t("uiMoreEntries", { count: scene.hidden }) }}
    </p>
  </div>
</template>
