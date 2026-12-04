import type { GraphEdge, GraphNode, NodeType, EdgeKind } from "@shared/types";

import type { EdgeGroup } from "@/lib/meta";

import { EDGE_META } from "@/lib/meta";

import type { GraphModel } from "../model";

import { sharedSolutions, solutionsOf, collator, edgeKey, fold } from "../util";

/** One edge of the graph as a row of the relations table. */
export interface RelationRow {
  /** `edgeKey(edge)`: the same id wherever the edge is shown. */
  id: string;
  edge: GraphEdge;
  from: GraphNode;
  kind: EdgeKind;
  /** What the relation filter switches (`EDGE_META`). */
  group: EdgeGroup;
  to: GraphNode;
  /** Where the edge is drawn: the solutions both ends share, else the solutions of either end. */
  solutions: string[];
  conditions: readonly string[];
  actions: readonly string[];
  /** Labels, solutions, conditions and actions, folded: compare with `fold(query)`. */
  text: string;
}

/** Every edge as a row, by source label then target label. `contains` included: filter by group. */
export function relationRows(model: GraphModel): RelationRow[] {
  const rows: RelationRow[] = [];
  for (const edge of model.graph.edges) {
    const from = model.nodes.get(edge.from);
    const to = model.nodes.get(edge.to);
    if (!from || !to) continue;

    const shared = sharedSolutions(from, to);
    const solutions =
      shared.length > 0 ? shared : [...new Set([...solutionsOf(from), ...solutionsOf(to)])];
    const conditions = edge.conditions ?? [];
    const actions = edge.actions ?? [];
    rows.push({
      id: edgeKey(edge),
      edge,
      from,
      kind: edge.kind,
      group: EDGE_META[edge.kind].group,
      to,
      solutions,
      conditions,
      actions,
      text: fold([from.label, to.label, ...solutions, ...conditions, ...actions].join("\n")),
    });
  }

  const compare = collator(model.graph.locale).compare;
  return rows.sort(
    (a, b) =>
      compare(a.from.label, b.from.label) ||
      compare(a.to.label, b.to.label) ||
      a.id.localeCompare(b.id),
  );
}

/** What the table leaves out: the page's filters (useFilters), the same as in the diagram. */
export interface RowFilter {
  hiddenTypes: ReadonlySet<NodeType>;
  hiddenGroups: ReadonlySet<EdgeGroup>;
  showDisabled: boolean;
  /** `contains` rows only while the diagram draws sites as edges rather than frames. */
  showContains: boolean;
  /** Only the rows this node starts or ends (the route's `node`). */
  node?: string;
}

function isDisabled(row: RelationRow): boolean {
  return row.from.state === "disabled" || row.to.state === "disabled";
}

/**
 * The node a row is about when it opens the diagram: the one that acts. That is the flow a
 * trigger starts, otherwise the end the edge comes from (the writer, the app, the caller).
 */
export function rowSubject(row: RelationRow): string {
  return row.kind === "triggers" ? row.to.id : row.from.id;
}

/**
 * The rows a table lists before filters and search: `contains` only when asked for, and only the
 * node's own when narrowed to one.
 */
export function listedRows(
  rows: readonly RelationRow[],
  showContains: boolean,
  node?: string,
): RelationRow[] {
  return rows.filter(
    (row) =>
      (showContains || row.kind !== "contains") &&
      (!node || row.from.id === node || row.to.id === node),
  );
}

/** The listed rows the filters keep: both ends' types shown, the group shown, no hidden flow. */
export function filterRows(rows: readonly RelationRow[], filter: RowFilter): RelationRow[] {
  return listedRows(rows, filter.showContains, filter.node).filter(
    (row) =>
      !filter.hiddenTypes.has(row.from.type) &&
      !filter.hiddenTypes.has(row.to.type) &&
      !filter.hiddenGroups.has(row.group) &&
      (filter.showDisabled || !isDisabled(row)),
  );
}

/**
 * Rows whose labels, solutions, conditions or actions hold every word of the query, ignoring
 * case and accents ("losung" finds "Lösung"). An empty query keeps every row.
 */
export function searchRows(rows: readonly RelationRow[], query: string): RelationRow[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [...rows];
  return rows.filter((row) => words.every((word) => row.text.includes(word)));
}
