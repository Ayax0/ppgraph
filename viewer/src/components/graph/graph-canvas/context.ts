import type { Ref } from "vue";

import { createInjectionState } from "@vueuse/core";

import type { StrokeSpec, StrokeTone } from "@/lib/meta";

export type EndMarker = Exclude<StrokeSpec["marker"], "none">;

/**
 * What a GraphCanvas offers the things rendered inside it: nodes and edges (rendered by xyflow,
 * so they cannot emit to the page), the controls and the legend.
 */
export interface CanvasContext {
  /** The viewport zoom, 1 = 100 %. */
  zoom: Readonly<Ref<number>>;
  zoomIn: () => void;
  zoomOut: () => void;
  /** Fit the whole diagram into view. */
  fit: () => void;
  /** A row inside a node was chosen; the canvas reports it as a node click with the row's id. */
  activate: (id: string) => void;
  /** A group or stack asks to be expanded or collapsed. */
  toggle: (id: string) => void;
  /** `url(#…)` of this canvas's end marker for a stroke. */
  markerUrl: (marker: EndMarker, tone: StrokeTone) => string;
}

const [provideCanvas, injectCanvas] = createInjectionState((context: CanvasContext) => context);

export { provideCanvas };

export function useCanvas(): CanvasContext {
  const context = injectCanvas();
  if (!context) throw new Error("useCanvas() needs a GraphCanvas around it.");
  return context;
}

/** The id of a marker definition; CanvasMarkers defines them, edges point at them. */
export function markerId(prefix: string, marker: EndMarker, tone: StrokeTone): string {
  return `${prefix}-${marker}-${tone}`;
}
