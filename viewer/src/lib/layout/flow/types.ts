/** A plain box: a node, a ghost, an entry of a bucket. Sizes default per layout. */
export interface FlowNode {
  id: string;
  width?: number;
  height?: number;
}

/**
 * A header with rows under it: a stack of similar flows, a solution with its flows. Laid out as
 * a placed node with its shown rows as children (`parent` set, rect relative to the group). The
 * header stands for the group; a row stands for itself while shown and for its group while
 * hidden, so an edge to a hidden row comes out with `to` (or `from`) set to the group.
 */
export interface FlowGroup {
  id: string;
  width?: number;
  rows: readonly string[];
  expanded: boolean;
}

export type FlowItem = FlowGroup | FlowNode;
