import type { NodeType } from "@shared/types";
import type { Node } from "@xyflow/vue";

import { cva } from "class-variance-authority";

import type { Severity } from "@/lib/meta";

export { default as EntityNode } from "./EntityNode.vue";

/**
 * How a node is drawn, apart from its type:
 * - ghost: only hinted at — a cascade end that returns into the chain, a flow another verb starts
 * - end: written to, but nothing is triggered there ("kein Trigger")
 * - unresolved: a reference that leads nowhere
 * - dormant: a disabled flow
 */
export type EntityState = "unresolved" | "default" | "dormant" | "ghost" | "end";

// A type alias, not an interface: xyflow requires node data to be a Record<string, unknown>.
export type EntityNodeData = {
  type: NodeType;
  label: string;
  /** Second line: site, solution, a trigger hint ("nur bei Anlegen"). */
  sublabel?: string;
  /** A trigger condition, shown in mono in place of the sublabel. */
  condition?: string;
  state?: EntityState;
  /** The write leads back into a list or table of the same cascade. */
  returns?: boolean;
  /** Drawn in several solutions: a second card peeks out behind it. */
  shared?: boolean;
  severity?: Severity;
  selected?: boolean;
  /** A neighbour of the selection: outlined below the detail level, where no edge shows it. */
  related?: boolean;
  dimmed?: boolean;
};

export type EntityCanvasNode = Node<EntityNodeData, "entity">;

/** The full box (detail level). */
export const entityBoxVariants = cva(
  "relative flex size-full items-center gap-2 border border-surface-border bg-card pr-2.5 pl-[7px] text-left text-xs leading-[15px] text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring",
  {
    variants: {
      shape: {
        box: "rounded-lg",
        pill: "rounded-full",
      },
      state: {
        default: "",
        ghost: "border-dashed border-ghost bg-transparent shadow-none",
        end: "bg-muted shadow-none",
        unresolved: "border-dashed border-severity-warning",
        dormant: "border-dashed bg-canvas shadow-none",
      },
      // A shared box shows the card stacked behind it; any other box drops its shadow in dark.
      shared: {
        true: "shadow-[4px_-4px_0_-1px_var(--color-card),4px_-4px_0_0_var(--color-surface-border)]",
        false: "dark:shadow-none",
      },
      selected: { true: "border-foreground ring-1 ring-foreground" },
      dimmed: { true: "opacity-30" },
    },
    defaultVariants: { shape: "box", state: "default", shared: false },
  },
);

export const entityLabelVariants = cva("truncate font-medium", {
  variants: {
    muted: { true: "text-muted-foreground" },
  },
});

export const entitySubVariants = cva("truncate leading-[14px] text-muted-foreground", {
  variants: {
    // A condition, in the narrower mono face a step smaller.
    mono: { true: "font-mono text-caption-xs", false: "text-caption-sm" },
  },
});
