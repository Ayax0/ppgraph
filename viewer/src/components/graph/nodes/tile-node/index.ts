import type { NodeType } from "@shared/types";
import type { Node } from "@xyflow/vue";

import { cva } from "class-variance-authority";

import type { Severity } from "@/lib/meta";

export { default as TileNode } from "./TileNode.vue";

// A type alias, not an interface: xyflow requires node data to be a Record<string, unknown>.
export type TileNodeData = {
  title: string;
  /** Nodes drawn in the solution ("13 Objekte"). */
  objectCount: number;
  /** How many of each type: the proportion bar at the tile's foot. */
  counts: Partial<Record<NodeType, number>>;
  /** The worst finding in the solution. */
  severity?: Severity;
  selected?: boolean;
  dimmed?: boolean;
};

export type TileCanvasNode = Node<TileNodeData, "tile">;

/** The tile as designed, in screen pixels; it is scaled to the rect it is laid out in. */
export const TILE_DESIGN = { width: 104, height: 92 } as const;

/** One solution at the far level: name, size, mix of technologies. */
export const tileNodeVariants = cva(
  "relative flex origin-top-left flex-col gap-[3px] rounded-xl border bg-background px-2.5 py-[9px] text-left text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-card",
  {
    variants: {
      // Either colour, never both: two on one element resolve by class name, not by intent.
      selected: {
        true: "border-foreground ring-1 ring-foreground",
        false: "border-surface-border",
      },
      dimmed: { true: "opacity-30" },
    },
    defaultVariants: { selected: false },
  },
);
