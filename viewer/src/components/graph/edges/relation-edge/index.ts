import { cva } from "class-variance-authority";

import type { Point } from "@/lib/layout/geometry";
import type { EdgeStyle } from "@/lib/meta";

export { default as RelationEdge } from "./RelationEdge.vue";

export interface RelationEdgeData {
  style: EdgeStyle;
  /** The routed SVG path from the layout; without one, a smoothstep path between the nodes. */
  path?: string;
  /** Where the label or count sits; between the two ends when absent. */
  labelAt?: Point;
  /** How many relations the edge stands for; above 1 it shows "×n". */
  count?: number;
  /** A word on the edge, instead of the count. */
  label?: string;
  /** Tooltip of the label or count. */
  title?: string;
  /** Part of the selected path: thicker and never dashed. */
  highlighted?: boolean;
  dimmed?: boolean;
}

export interface RelationCanvasEdge {
  id: string;
  source: string;
  target: string;
  type: "relation";
  data: RelationEdgeData;
}

export const relationEdgeVariants = cva("", {
  variants: {
    dimmed: { true: "opacity-30" },
  },
});

/** A bundle of edges is drawn a little heavier than one edge (mockup `.e.agg`). */
export const BUNDLE_WIDTH = 2.25;
