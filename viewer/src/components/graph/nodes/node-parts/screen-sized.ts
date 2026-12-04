import type { ComputedRef } from "vue";

import { computed } from "vue";

import { useSemanticZoom } from "@/composables/useSemanticZoom";

import { useCanvas } from "../../graph-canvas/context";

/**
 * Below the detail level, chrome text (a card's title, a section's caption) keeps its size on
 * screen: scaled by 1 / zoom from its top left, its box narrowed by the zoom so it still spans
 * the node. The layouts leave room for it from the compact threshold on.
 */
export function useScreenSized(): ComputedRef<{ scale: number; width: string } | undefined> {
  const level = useSemanticZoom();
  const canvas = useCanvas();
  return computed(() => {
    if (level.value === "detail") return undefined;
    const zoom = canvas.zoom.value;
    return { scale: 1 / zoom, width: `${100 * zoom}%` };
  });
}
