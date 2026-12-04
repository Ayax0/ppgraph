import type { NodeType } from "@shared/types";
import type { Node } from "@xyflow/vue";

import type { NodeRowData } from "../node-parts";

export { default as StackNode } from "./StackNode.vue";

// A type alias, not an interface: xyflow requires node data to be a Record<string, unknown>.
/** Several nodes of one type that play the same part ("8 Stufen-Flows"), folded into one. */
export type StackNodeData = {
  type: NodeType;
  title: string;
  /** What they have in common ("je eine StatusNumber"). */
  subtitle?: string;
  rows: NodeRowData[];
  expanded: boolean;
  /** Folded, it still shows `rows` (its first few, as the impact cascade lays it out). */
  preview?: boolean;
  dimmed?: boolean;
};

export type StackCanvasNode = Node<StackNodeData, "stack">;
