import type { VariantProps } from "class-variance-authority";

import { cva } from "class-variance-authority";

export { default as EdgeSwatch } from "./EdgeSwatch.vue";

/**
 * The colour of an edge stroke (`StrokeTone` in lib/meta) as `currentColor`. Every line, marker and
 * line sample takes its colour from here, so the canvas and its key cannot drift apart.
 */
export const edgeToneVariants = cva("", {
  variants: {
    tone: {
      edge: "text-edge",
      "edge-subtle": "text-edge-subtle",
      "edge-call": "text-edge-call",
      warning: "text-severity-warning",
      flow: "text-tech-flow",
      app: "text-tech-app",
    },
  },
});

export type EdgeToneVariants = VariantProps<typeof edgeToneVariants>;

/** A highlighted path is thicker and never dashed, so it cannot be mistaken for a read. */
export const HIGHLIGHT_WIDTH = 3;
