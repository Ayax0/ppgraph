import type { Node } from "@xyflow/vue";

import type { NodeRowData } from "../node-parts";

export { default as GroupNode } from "./GroupNode.vue";

// A type alias, not an interface: xyflow requires node data to be a Record<string, unknown>.
/** A solution's members that relate to the node in focus, each with what it does to it. */
export type GroupNodeData = {
  title: string;
  /** What the rows are ("2 Cloud Flows"). */
  detail?: string;
  rows: NodeRowData[];
  expanded: boolean;
  selected?: boolean;
  dimmed?: boolean;
};

// Not "group": xyflow styles its own group node type by that name.
export type GroupCanvasNode = Node<GroupNodeData, "solutionGroup">;
