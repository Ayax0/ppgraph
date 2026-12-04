<script setup lang="ts">
import type { StrokeTone } from "@/lib/meta";

import { edgeToneVariants } from "@/components/entity/edge-swatch";
import { STROKE } from "@/lib/meta";

import type { EndMarker } from "../../graph-canvas/context";

import { markerId } from "../../graph-canvas/context";

defineProps<{
  /** Keeps the ids apart when a page shows more than one canvas. */
  prefix: string;
}>();

const GEOMETRY: Record<EndMarker, { refX: number; size: number; orient: string }> = {
  arrow: { refX: 8.5, size: 8, orient: "auto-start-reverse" },
  bar: { refX: 5.5, size: 9, orient: "auto" },
};

// One definition per end mark and colour that a stroke uses: a marker paints with the colour of
// its own place in the document, not with the colour of the line pointing at it.
function usedMarkers() {
  const markers = new Map<string, { marker: EndMarker; tone: StrokeTone }>();
  for (const { marker, tone } of Object.values(STROKE)) {
    if (marker !== "none") markers.set(`${marker}-${tone}`, { marker, tone });
  }
  return [...markers.values()];
}

const MARKERS = usedMarkers();
</script>

<template>
  <svg class="pointer-events-none absolute size-0" aria-hidden="true">
    <defs>
      <marker
        v-for="{ marker, tone } in MARKERS"
        :id="markerId(prefix, marker, tone)"
        :key="markerId(prefix, marker, tone)"
        :class="edgeToneVariants({ tone })"
        viewBox="0 0 10 10"
        refY="5"
        markerUnits="userSpaceOnUse"
        :refX="GEOMETRY[marker].refX"
        :markerWidth="GEOMETRY[marker].size"
        :markerHeight="GEOMETRY[marker].size"
        :orient="GEOMETRY[marker].orient"
      >
        <path v-if="marker === 'arrow'" d="M0 1 L9 5 L0 9 z" fill="currentColor" />
        <path v-else d="M9 0.5 V9.5" fill="none" stroke="currentColor" stroke-width="2.2" />
      </marker>
    </defs>
  </svg>
</template>
