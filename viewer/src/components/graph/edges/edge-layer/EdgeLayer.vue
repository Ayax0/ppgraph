<script setup lang="ts">
import { computed } from "vue";

import type { Rect } from "@/lib/layout/geometry";

import type { CanvasEdge } from "..";

import { AggregateEdge } from "../aggregate-edge";
import { RelationEdge } from "../relation-edge";

const props = defineProps<{
  edges: CanvasEdge[];
  /** Every node's rect in diagram coordinates, by id. */
  rects: ReadonlyMap<string, Rect>;
}>();

// An edge whose end is not on the canvas has nowhere to go.
const drawn = computed(() =>
  props.edges.flatMap((edge) => {
    const from = props.rects.get(edge.source);
    const to = props.rects.get(edge.target);
    return from && to ? [{ edge, from, to }] : [];
  }),
);
</script>

<template>
  <!--
    One SVG for every edge, between the frames (z-index 0) and the nodes inside them (2): xyflow
    would draw each edge in an SVG of its own, which made panning a large diagram several times
    slower (see the canvas kit report).
  -->
  <svg
    class="pointer-events-none absolute top-0 left-0 z-1 size-px overflow-visible"
    aria-hidden="true"
  >
    <template v-for="{ edge, from, to } in drawn" :key="edge.id">
      <RelationEdge v-if="edge.type === 'relation'" :data="edge.data" :from="from" :to="to" />
      <AggregateEdge v-else :data="edge.data" :from="from" :to="to" />
    </template>
  </svg>
</template>
