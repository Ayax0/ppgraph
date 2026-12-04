import type { Ref } from "vue";

import { createInjectionState } from "@vueuse/core";
import { computed } from "vue";

/**
 * How much of a node the canvas can afford to show. The layout stays the same at every level; only
 * the rendering changes, so nothing moves when the zoom crosses a threshold.
 */
export type ZoomLevel = "compact" | "detail" | "far";

/** Below this zoom a node is a few pixels tall: one tile per solution, bars at most. */
export const FAR_BELOW = 0.35;
/** From this zoom on, a 12 px label is at least 10 px on screen and can be read. */
export const DETAIL_FROM = 0.85;

export function zoomLevel(zoom: number): ZoomLevel {
  if (zoom < FAR_BELOW) return "far";
  return zoom < DETAIL_FROM ? "compact" : "detail";
}

const [provideSemanticZoom, injectSemanticZoom] = createInjectionState(
  (level: Readonly<Ref<ZoomLevel>>) => level,
);

/** Provided by GraphCanvas; a canvas can pin it (a small preview that must stay readable). */
export { provideSemanticZoom };

/**
 * The level the surrounding canvas is at. Nodes read it to switch between bar and box; it only
 * changes when the zoom crosses a threshold, so nodes do not re-render while zooming within one.
 * Outside a canvas (a static preview) everything is shown in full.
 */
export function useSemanticZoom(): Readonly<Ref<ZoomLevel>> {
  return injectSemanticZoom() ?? computed(() => "detail");
}
