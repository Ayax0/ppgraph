import { cva } from "class-variance-authority";

import type { Point } from "@/lib/layout/geometry";

export { default as AggregateEdge } from "./AggregateEdge.vue";

/** All relations between two solutions at the far level, drawn as one line. */
export interface AggregateEdgeData {
  count: number;
  /** The routed SVG path from the layout; without one, a straight line between the nodes. */
  path?: string;
  labelAt?: Point;
  /** Touches the selected solution: drawn in the foreground colour, with its count. */
  highlighted?: boolean;
  dimmed?: boolean;
}

export interface AggregateCanvasEdge {
  id: string;
  source: string;
  target: string;
  type: "aggregate";
  data: AggregateEdgeData;
}

export const aggregateEdgeVariants = cva("text-edge-subtle", {
  variants: {
    highlighted: { true: "text-foreground" },
    dimmed: { true: "opacity-30" },
  },
});

/** Stroke width for a number of relations: 1 → 1.5 px, growing by half a pixel each, up to 4. */
export function aggregateWidth(count: number): number {
  return Math.min(4, 1 + count / 2);
}
