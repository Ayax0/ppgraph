import { cva } from "class-variance-authority";

import type { CanvasNode } from "../nodes";

export { default as GraphCanvas } from "./GraphCanvas.vue";
export type { CanvasContext } from "./context";
export { useCanvas } from "./context";

/** How far the canvas zooms out and in; the semantic levels lie in between (useSemanticZoom). */
export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 2;
/** Zoom buttons and fit animate; wheel and drag do not. */
export const ZOOM_DURATION = 200;

/** Nodes that frame others: drawn below the edges, while what they hold is drawn above. */
export const CONTAINERS: ReadonlySet<CanvasNode["type"]> = new Set(["solutionCard", "section"]);

/** A node in the mini map: only top-level frames, outlined in the colour of their worst finding. */
export const minimapNodeVariants = cva("", {
  variants: {
    child: { true: "hidden" },
    severity: {
      critical: "stroke-severity-critical",
      warning: "stroke-severity-warning",
      info: "stroke-severity-info",
    },
  },
});
