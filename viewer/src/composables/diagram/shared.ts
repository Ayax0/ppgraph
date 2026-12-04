import type { GraphNode, EdgeKind, NodeType } from "@shared/types";
import type { Node } from "@xyflow/vue";

import type { ViewEdgeKind, EdgeGroup, EdgeStyle, Severity } from "@/lib/meta";
import type { PlacedNode } from "@/lib/layout/types";
import type { Translate } from "@/composables/useT";
import type { GraphModel } from "@/lib/graph";

import { VERB_LABEL_KEYS, verbOfWrite, EDGE_META } from "@/lib/meta";
import { isUnresolved } from "@/lib/graph";

export type Placement = Pick<Node, "parentId" | "position" | "height" | "width" | "id">;

/** Where xyflow puts a laid-out node: position relative to its parent, size, parent. */
export function placement(placed: PlacedNode): Placement {
  const { x, y, width, height } = placed.rect;
  const base = { id: placed.id, position: { x, y }, width, height };
  return placed.parent === undefined ? base : { ...base, parentId: placed.parent };
}

/** What the filter leaves out, as one snapshot of `useFilters()`. */
export interface DiagramFilter {
  hiddenTypes: ReadonlySet<NodeType>;
  hiddenGroups: ReadonlySet<EdgeGroup>;
  showDisabled: boolean;
  groupBySite: boolean;
}

export const NO_FILTER: DiagramFilter = {
  hiddenTypes: new Set(),
  hiddenGroups: new Set(),
  showDisabled: true,
  groupBySite: true,
};

export function isNodeShown(filter: DiagramFilter, node: GraphNode): boolean {
  if (filter.hiddenTypes.has(node.type)) return false;
  return filter.showDisabled || node.state !== "disabled";
}

export function isKindShown(filter: DiagramFilter, kind: ViewEdgeKind): boolean {
  return !filter.hiddenGroups.has(EDGE_META[kind].group);
}

/** The worst finding worth a marker; hints (info) would put a dot on half the diagram. */
export function markerSeverity(model: GraphModel, nodeId: string): undefined | Severity {
  const [worst] = model.findingsByNode.get(nodeId) ?? [];
  return worst && worst.severity !== "info" ? worst.severity : undefined;
}

/** The name a node is drawn with. */
export function nodeLabel(node: GraphNode, t: Translate): string {
  return isUnresolved(node) ? t("commonUnresolved") : node.label;
}

/** An edge as drawn: ends, line style, and how many relations it stands for. */
export interface DrawnEdge {
  /** `from>to|style`: one line per pair and style. */
  id: string;
  from: string;
  to: string;
  style: EdgeStyle;
  kinds: ViewEdgeKind[];
  count: number;
}

/**
 * Merges edges that would be drawn on top of each other — same ends, same line — into one that
 * counts them. Creates and updates share a line; a delete never merges into a write.
 */
export function mergeEdges(
  edges: Iterable<{ from: string; to: string; kind: ViewEdgeKind }>,
): DrawnEdge[] {
  const merged = new Map<string, DrawnEdge>();
  for (const { from, to, kind } of edges) {
    if (from === to) continue;
    const style = EDGE_META[kind].style;
    const id = `${from}>${to}|${style}`;
    const known = merged.get(id);
    if (!known) {
      merged.set(id, { id, from, to, style, kinds: [kind], count: 1 });
      continue;
    }
    known.count++;
    if (!known.kinds.includes(kind)) known.kinds.push(kind);
  }
  return [...merged.values()];
}

/** "Anlegen oder Ändern": the writes a trigger listens for, in the report's language. */
export function verbList(kinds: readonly EdgeKind[], t: Translate, locale: string): string {
  const verbs = kinds.flatMap((kind) => {
    const verb = verbOfWrite(kind);
    return verb ? [t(VERB_LABEL_KEYS[verb])] : [];
  });
  return new Intl.ListFormat(locale, { type: "disjunction" }).format(verbs);
}

/** All three writes start it: nothing worth saying. */
function isNarrowTrigger(refiredBy: readonly EdgeKind[] | null): boolean {
  return refiredBy !== null && refiredBy.length > 0 && refiredBy.length < 3;
}

/**
 * The second line of a triggered flow: its condition (mono) when it has one, else the writes it
 * listens for when that is not all of them ("nur bei Anlegen").
 */
export function triggerHint(
  conditions: readonly string[],
  refiredBy: readonly EdgeKind[] | null,
  t: Translate,
  locale: string,
): { condition: string } | { sublabel: string } | null {
  const [first, ...more] = conditions;
  if (first !== undefined) return { condition: more.length ? `${first} +${more.length}` : first };
  if (!refiredBy || !isNarrowTrigger(refiredBy)) return null;
  return { sublabel: t("impactOnlyOn", { verbs: verbList(refiredBy, t, locale) }) };
}
