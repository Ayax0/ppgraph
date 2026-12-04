import type { Viewport } from "@xyflow/vue";
import type { ComputedRef } from "vue";

import { useVueFlowStore, setupVueFlow } from "@xyflow/vue";
import { useEventListener } from "@vueuse/core";
import { computed } from "vue";

import type { Point, Rect, Size } from "@/lib/layout/geometry";

import { ZOOM_DURATION } from "@/components/graph/graph-canvas";

import type { Insets } from "./camera";

import { revealViewport, swapViewport } from "./camera";

export interface DiagramCanvas {
  /** The current pan and zoom; `{ x: 0, y: 0, zoom: 1 }` until the canvas is ready. */
  viewport: ComputedRef<Viewport>;
  /** The pane's size on screen. */
  size: ComputedRef<Size>;
  setViewport: (viewport: Viewport) => void;
  /**
   * Moves a rect into the middle of the free view when it is not fully in it, at the current zoom.
   * The insets keep it clear of the panels floating on the canvas.
   */
  reveal: (rect: Rect, insets: Insets) => void;
  /** Pans the view by screen pixels. */
  panBy: (delta: Point) => void;
  /**
   * After one layout replaced another at the same zoom: keeps what was under the pointer (or the
   * middle) where it was, mapped from the old frames to the new ones.
   */
  swapLayout: (from: ReadonlyMap<string, Rect>, to: ReadonlyMap<string, Rect>) => void;
}

/**
 * The page's own handle on the canvas it renders. It creates the xyflow store that the
 * GraphCanvas below it then uses (xyflow reuses a store provided above it), so the page can read
 * the viewport and move the camera without reaching into the component. Call it in the page's
 * setup, before the GraphCanvas renders.
 */
export function useDiagramCanvas(): DiagramCanvas {
  const flow = setupVueFlow();
  const store = useVueFlowStore();
  const viewport = computed(() => flow.viewport.value);
  const size = computed(() => ({ width: store.dimensions.width, height: store.dimensions.height }));

  let pointer: Point | null = null;
  useEventListener(
    () => store.vueFlowRef,
    "pointermove",
    (event: PointerEvent) => (pointer = { x: event.clientX, y: event.clientY }),
  );
  useEventListener(
    () => store.vueFlowRef,
    "pointerleave",
    () => (pointer = null),
  );

  /** The pointer in the pane's coordinates, or the pane's middle when it is elsewhere. */
  function anchor(): Point {
    const box = store.vueFlowRef?.getBoundingClientRect();
    if (!pointer || !box) return { x: size.value.width / 2, y: size.value.height / 2 };
    return { x: pointer.x - box.left, y: pointer.y - box.top };
  }

  return {
    viewport,
    size,
    setViewport: (next) => void flow.setViewport(next),
    reveal: (rect, insets) => {
      const next = revealViewport(viewport.value, size.value, insets, rect);
      // Linear: the default smooth path zooms out on a long pan, past the far threshold and back.
      if (next) void flow.setViewport(next, { duration: ZOOM_DURATION, interpolate: "linear" });
    },
    panBy: (delta) => void flow.panBy(delta),
    swapLayout: (from, to) => {
      void flow.setViewport(swapViewport(viewport.value, size.value, anchor(), from, to));
    },
  };
}

/**
 * Keeps each node or edge object while its content stays the same, so a new selection re-renders
 * only the nodes and edges it changes.
 */
export function useStable<T extends { id: string }>(source: () => T[]): ComputedRef<T[]> {
  let previous = new Map<string, { key: string; item: T }>();
  return computed(() => {
    const next = new Map<string, { key: string; item: T }>();
    const list = source().map((item) => {
      const key = JSON.stringify(item);
      const known = previous.get(item.id);
      const kept = known?.key === key ? known.item : item;
      next.set(item.id, { key, item: kept });
      return kept;
    });
    previous = next;
    return list;
  });
}
