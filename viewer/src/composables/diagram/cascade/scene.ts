import type { CascadeStack, CascadeNode, GraphModel, Cascade } from "@/lib/graph";
import type { FlowItem } from "@/lib/layout/flow";

import { STACK_ROWS_MIN } from "@/lib/graph";
import { CASCADE } from "@/lib/layout/flow";
import { EDGE_META } from "@/lib/meta";

import type { DiagramFilter, DrawnEdge } from "../shared";

import { isKindShown, isNodeShown, mergeEdges } from "../shared";

/** The cascade as the layout takes it, once the filter and the folded stacks have had their say. */
export interface CascadeScene {
  stages: FlowItem[][];
  /** Merged per pair and style; an end in a folded-away row is moved to its stack. */
  edges: DrawnEdge[];
  items: ReadonlyMap<string, CascadeNode>;
  /** The stacks drawn as a group, by id. */
  stacks: ReadonlyMap<string, CascadeStack>;
  /** The rows each stack shows: all when expanded, the first few when folded. */
  rows: ReadonlyMap<string, readonly string[]>;
  /** Row → its stack. Rows are drawn inside the stack node, so edges end there on the canvas. */
  rowOf: ReadonlyMap<string, string>;
}

export interface CascadeSceneOptions {
  filter: DiagramFilter;
  /** Stacks drawn with every row. */
  expanded: ReadonlySet<string>;
}

/**
 * Columns of items, a stack of similar flows as one group in place of its members, and the edges
 * between what is drawn. The changed node stays whatever the filter says.
 */
export function cascadeScene(
  result: Cascade,
  model: GraphModel,
  options: CascadeSceneOptions,
): CascadeScene {
  const items = new Map(result.nodes.map((item) => [item.id, item]));
  const isShown = (id: string): boolean => {
    const item = items.get(id);
    if (!item) return false;
    if (item.role === "source") return true;
    const node = model.nodes.get(item.nodeId);
    return node !== undefined && isNodeShown(options.filter, node);
  };

  const stacks = new Map<string, CascadeStack>();
  const rows = new Map<string, readonly string[]>();
  const rowOf = new Map<string, string>();
  const drawnAs = new Map<string, string>();
  const groups = new Map<string, FlowItem>();
  for (const stack of result.stacks) {
    const members = stack.members.filter(isShown);
    if (members.length < STACK_ROWS_MIN) continue;
    const expanded = options.expanded.has(stack.id);
    const shown = expanded ? members : members.slice(0, CASCADE.stack.preview);
    stacks.set(stack.id, stack);
    rows.set(stack.id, shown);
    groups.set(stack.id, { id: stack.id, rows: members, expanded });
    for (const member of members) {
      rowOf.set(member, stack.id);
      drawnAs.set(member, shown.includes(member) ? member : stack.id);
    }
  }

  const stages = result.columns.map((column) => {
    const stage: FlowItem[] = [];
    for (const id of column.items) {
      if (!isShown(id)) continue;
      const stack = rowOf.get(id);
      const group = stack === undefined ? undefined : groups.get(stack);
      if (group && !stage.includes(group)) stage.push(group);
      if (stack !== undefined) continue;
      stage.push({ id });
      drawnAs.set(id, id);
    }
    return stage;
  });

  const edges = mergeEdges(
    result.edges.flatMap((edge) => {
      const from = drawnAs.get(edge.from);
      const to = drawnAs.get(edge.to);
      if (from === undefined || to === undefined) return [];
      // One line per style: a flow that creates and updates a list writes to it once.
      const kinds = edge.kinds.filter((kind) => isKindShown(options.filter, kind));
      const byStyle = new Map(kinds.map((kind) => [EDGE_META[kind].style, kind]));
      return [...byStyle.values()].map((kind) => ({ from, to, kind }));
    }),
  );

  return { stages, edges, items, stacks, rows, rowOf };
}

/** The stack a cascade item is folded into, if any: opened when the item is selected. */
export function stackOf(result: Cascade, itemId: string | null): string | null {
  if (itemId === null) return null;
  const item = result.nodes.find((node) => node.id === itemId);
  return item?.role === "flow" ? item.stack : null;
}

/**
 * The cascade item a `node` query means: an item id as the canvas sets it, or a node id (from a
 * link elsewhere) for its first drawing.
 */
export function resolveItem(result: Cascade, value: string | null): string | null {
  if (value === null) return null;
  const byItem = result.nodes.find((item) => item.id === value);
  if (byItem) return byItem.id;
  return result.nodes.find((item) => item.nodeId === value)?.id ?? null;
}
