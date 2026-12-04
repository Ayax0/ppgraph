import type { Node } from "@xyflow/vue";

import { cva } from "class-variance-authority";

import type { Severity } from "@/lib/meta";

export { default as SolutionCardNode } from "./SolutionCardNode.vue";

// A type alias, not an interface: xyflow requires node data to be a Record<string, unknown>.
export type SolutionCardNodeData = {
  title: string;
  /** Nodes drawn in this solution ("25 Objekte"). */
  objectCount: number;
  /** Of those, lists and tables it shares with another solution ("2 geteilt"). */
  sharedCount?: number;
  /** The worst finding in the solution, and how many findings of that severity it has. */
  severity?: Severity;
  findingCount?: number;
  selected?: boolean;
  dimmed?: boolean;
};

export type SolutionCardCanvasNode = Node<SolutionCardNodeData, "solutionCard">;

/** A solution's frame; its apps, flows and sections are child nodes laid out inside it. */
export const solutionCardVariants = cva(
  "size-full rounded-xl border bg-background dark:bg-foreground/2",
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
