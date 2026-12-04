import type { NodeType } from "@shared/types";
import type { Node } from "@xyflow/vue";

import { cva } from "class-variance-authority";

import type { Severity } from "@/lib/meta";

export { default as ChipNode } from "./ChipNode.vue";

// A type alias, not an interface: xyflow requires node data to be a Record<string, unknown>.
export type ChipNodeData = {
  /** A list or table; its square takes the type's technology colour. */
  type: NodeType;
  label: string;
  /** How many relations it has, when it is worth saying ("25"). */
  count?: number;
  /** The reference leads nowhere: dashed, in the warning colour. */
  unresolved?: boolean;
  severity?: Severity;
  selected?: boolean;
  /** A neighbour of the selection: outlined below the detail level, where no edge shows it. */
  related?: boolean;
  dimmed?: boolean;
  /** Keeps its label at the compact level, hub or not, once the rows have room for it. */
  labelled?: boolean;
};

export type ChipCanvasNode = Node<ChipNodeData, "chip">;

/** From this many relations a list is a hub: its label carries the count. */
export const HUB_FROM = 8;

/** From this zoom, chip rows are far enough apart for a `labelled` chip to show its label. */
export const LABEL_ALL_FROM = 0.5;

/** A list or table inside a solution card: small enough for many. */
export const chipNodeVariants = cva(
  "relative flex size-full items-center gap-[5px] rounded-[4px] border border-surface-border bg-card pr-1.5 pl-1 text-left text-caption-sm font-medium whitespace-nowrap text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
  {
    variants: {
      unresolved: {
        true: "border-dashed border-severity-warning italic",
      },
      selected: { true: "border-foreground ring-1 ring-foreground" },
      related: { true: "outline-[1.5px] outline-offset-2 outline-foreground" },
      dimmed: { true: "opacity-30" },
      // Below the detail level a label keeps its size on screen (16 px high, from its slot's top,
      // clear of the site caption above; see OVERVIEW.section.caption): scaled by 1 / zoom.
      counterScaled: {
        true: "absolute top-0 h-4 w-max max-w-50 origin-top-left",
      },
    },
  },
);
