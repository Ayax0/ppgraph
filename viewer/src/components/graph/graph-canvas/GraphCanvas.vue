<script setup lang="ts">
import type { VueFlowInstance, InternalNode, Viewport, Padding } from "@xyflow/vue";

import { useTemplateRef, shallowRef, computed, useId, watch, ref } from "vue";
import { useElementSize, useDebounceFn } from "@vueuse/core";
import { Background, MiniMap, VueFlow } from "@xyflow/vue";

import type { ZoomLevel } from "@/composables/useSemanticZoom";
import type { Size } from "@/lib/layout/geometry";

import { provideSemanticZoom, zoomLevel } from "@/composables/useSemanticZoom";
import { absoluteRects } from "@/lib/layout/rects";
import { bounds } from "@/lib/layout/geometry";
import { useT } from "@/composables/useT";

import type { CanvasEdge } from "../edges";
import type { CanvasNode } from "../nodes";

import { minimapNodeVariants, ZOOM_DURATION, CONTAINERS, MAX_ZOOM, MIN_ZOOM } from ".";
import { CanvasMarkers, EdgeLayer } from "../edges";
import { CanvasControls } from "../canvas-controls";
import { provideCanvas, markerId } from "./context";
import "./canvas.css";
import { nodeTypes } from "../nodes";

const props = withDefaults(
  defineProps<{
    /** Positioned and sized by a layout: every node needs `width` and `height`. */
    nodes: CanvasNode[];
    edges: CanvasEdge[];
    /** Room around the diagram when it is fitted into view. */
    fitPadding?: Padding;
    /**
     * Where fitting goes (on init and the fit button), given the canvas size; replaces fitting
     * every top-level node inside `fitPadding`. The overview opens at a readable level with it.
     */
    fitView?: (screen: Size) => Viewport;
    /** Pins the semantic level instead of following the zoom (a small preview, the gallery). */
    level?: ZoomLevel;
    minimap?: boolean;
    /**
     * Off for a picture that is only looked at (a finding's diagram): no pan, zoom or selection, no
     * controls, nothing to tab to; the wheel scrolls the page around it.
     */
    interactive?: boolean;
  }>(),
  { fitPadding: 32, minimap: true, interactive: true },
);

const emit = defineEmits<{
  /** A node, or a row inside a stack or group, was chosen: its id. */
  nodeClick: [id: string];
  paneClick: [];
  /** A stack or group asks to be expanded or collapsed. */
  toggle: [id: string];
  levelChange: [level: ZoomLevel];
}>();

defineSlots<{
  /** Across the top of the canvas: breadcrumbs, a lens bar. */
  overlay?: () => unknown;
  /** Bottom left, above the controls: a CanvasNote. */
  note?: () => unknown;
  /** Bottom left; CanvasControls by default. */
  controls?: () => unknown;
}>();

const t = useT();

const instance = shallowRef<VueFlowInstance<CanvasNode>>();
const zoom = computed(() => instance.value?.viewport.value.zoom ?? 1);
const level = computed(() => props.level ?? zoomLevel(zoom.value));

watch(level, (value) => emit("levelChange", value), { immediate: true });

provideSemanticZoom(level);

const markerPrefix = useId();

provideCanvas({
  zoom,
  zoomIn: () => instance.value?.zoomIn({ duration: ZOOM_DURATION }),
  zoomOut: () => instance.value?.zoomOut({ duration: ZOOM_DURATION }),
  fit: () => fit(),
  activate: (id) => emit("nodeClick", id),
  toggle: (id) => emit("toggle", id),
  markerUrl: (marker, tone) => `url(#${markerId(markerPrefix, marker, tone)})`,
});

// Frames below the edge layer, everything else above it. One copy per node object, so a node the
// page kept from its last render (useStable) stays the same object for xyflow and is not redrawn.
const layered = new WeakMap<CanvasNode, CanvasNode>();

function layer(node: CanvasNode): CanvasNode {
  const known = layered.get(node);
  if (known) return known;
  const copy = { ...node, zIndex: CONTAINERS.has(node.type) ? 0 : 2 };
  layered.set(node, copy);
  return copy;
}

const nodes = computed(() => props.nodes.map(layer));

// In diagram coordinates: a child node's position is relative to its parent.
const rects = computed(() =>
  absoluteRects(
    props.nodes.map((node) => ({
      id: node.id,
      rect: { ...node.position, width: node.width ?? 0, height: node.height ?? 0 },
      parent: node.parentId,
    })),
  ),
);

const root = useTemplateRef("root");
const size = useElementSize(root);

// Not xyflow's fitView, which waits for the nodes to be measured: the layout knows every rect.
function fit(duration = ZOOM_DURATION) {
  if (instance.value && props.fitView) {
    const screen = { width: size.width.value, height: size.height.value };
    instance.value.setViewport(props.fitView(screen), { duration });
    return;
  }
  const top = props.nodes
    .filter((node) => !node.parentId)
    .flatMap((node) => rects.value.get(node.id) ?? []);
  if (!instance.value || !top.length) return;
  instance.value.fitBounds(bounds(top), { padding: props.fitPadding, duration });
}

function onInit(flow: VueFlowInstance<CanvasNode>) {
  instance.value = flow;
  fit(0);
}

// While the view moves, the diagram is one composited layer that only shifts; when it rests, it is
// painted again at the new scale, so text is sharp.
const moving = ref(false);
const rest = useDebounceFn(() => (moving.value = false), 150);

function onMove() {
  moving.value = true;
  rest();
}

// The mini map asks for every node's class on every pan frame: look it up, do not build it.
const minimapClasses = computed(
  () =>
    new Map(
      props.nodes.map((node) => [
        node.id,
        minimapNodeVariants({
          child: Boolean(node.parentId),
          severity: "severity" in node.data ? node.data.severity : undefined,
        }),
      ]),
    ),
);

function minimapNodeClass(node: InternalNode) {
  return minimapClasses.value.get(node.id) ?? "";
}
</script>

<template>
  <div
    ref="root"
    class="relative size-full overflow-hidden"
    :inert="!interactive"
    :data-moving="moving || undefined"
  >
    <CanvasMarkers :prefix="markerPrefix" />
    <VueFlow
      :nodes="nodes"
      :node-types="nodeTypes"
      :min-zoom="MIN_ZOOM"
      :max-zoom="MAX_ZOOM"
      :nodes-draggable="false"
      :nodes-connectable="false"
      :nodes-focusable="false"
      :edges-focusable="false"
      :elements-selectable="false"
      :zoom-on-double-click="false"
      :delete-key-code="null"
      :selection-key-code="null"
      :multi-selection-key-code="null"
      attribution-position="bottom-center"
      disable-keyboard-a11y
      @init="onInit"
      @viewport-change="onMove"
      @node-click="({ node }) => emit('nodeClick', node.id)"
      @pane-click="emit('paneClick')"
    >
      <template #zoom-pane>
        <EdgeLayer :edges="edges" :rects="rects" />
      </template>
      <!-- At far the dots would be sub-pixel and 4.5 px apart: a grey haze repainted on every pan frame. -->
      <Background v-if="level !== 'far'" variant="dots" :gap="18" :size="1" />
      <MiniMap
        v-if="minimap"
        pannable
        :width="200"
        :height="120"
        :mask-stroke-width="1.5"
        :node-class-name="minimapNodeClass"
        :aria-label="t('graphMiniMap')"
        class="overflow-hidden rounded-lg border border-surface-border shadow-xs"
      />
    </VueFlow>
    <div class="pointer-events-none absolute inset-x-0 top-0 z-10 *:pointer-events-auto">
      <slot name="overlay" />
    </div>
    <div class="absolute bottom-4 left-4 z-10 flex flex-col items-start gap-2">
      <slot name="note" />
      <slot v-if="interactive" name="controls">
        <CanvasControls />
      </slot>
    </div>
  </div>
</template>
