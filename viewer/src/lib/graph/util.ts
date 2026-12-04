import type { GraphEdge, GraphNode, EdgeKind } from "@shared/types";
import type { Locale } from "@shared/i18n/messages";

import { WRITE_KINDS } from "@/lib/meta";

import type { GraphModel } from "./model";

import { NO_SOLUTION } from "./model";

/** Appends to the list under `key`, creating it on first use. */
export function push<K, V>(map: Map<K, V[]>, key: K, value: V): void {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
}

const collators = new Map<Locale, Intl.Collator>();

/** Labels sort in the report's language (ä next to a in German), numbers in numeric order. */
export function collator(locale: Locale): Intl.Collator {
  const known = collators.get(locale);
  if (known) return known;
  const created = new Intl.Collator(locale, { numeric: true });
  collators.set(locale, created);
  return created;
}

/** Lower case without diacritics: what search and filters compare, so "losung" finds "Lösung". */
export function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/** A list or table: what can be written to, and so what an impact analysis starts from. */
export function isDataSource(node: Pick<GraphNode, "type">): boolean {
  return node.type === "list" || node.type === "table";
}

/** The site a list sits on, by name ("Purchasing"). */
export function siteLabel(model: GraphModel, node: Pick<GraphNode, "siteId">): undefined | string {
  return node.siteId ? model.nodes.get(node.siteId)?.label : undefined;
}

/**
 * A list or table the environment points at in vain; its label is the GUID it is referenced by. A
 * flow with `resolved: false` is one nobody calls, which is a finding, not a missing object.
 */
export function isUnresolved(node: GraphNode): boolean {
  return node.type !== "flow" && node.type !== "app" && node.resolved === false;
}

/** The solutions a node is drawn in; the leftovers group when no solution owns it. */
export function solutionsOf(node: GraphNode): readonly string[] {
  return node.solutions?.length ? node.solutions : [NO_SOLUTION];
}

/** The solutions both ends are drawn in: the cards an edge between them belongs to. */
export function sharedSolutions(a: GraphNode, b: GraphNode): string[] {
  const other = solutionsOf(b);
  return solutionsOf(a).filter((solution) => other.includes(solution));
}

/** A flow's or an app's own solution, the grouping key the dependencies view files it under. */
export function ownSolution(node: GraphNode): string {
  return node.solutionName ?? node.solution ?? NO_SOLUTION;
}

const KIND_ORDER: readonly EdgeKind[] = [
  "triggers",
  ...WRITE_KINDS,
  "reads",
  "other",
  "uses",
  "calls",
  "contains",
];

/** Kinds in reading order ("legt an · ändert"), whatever order the edges came in. */
export function sortKinds(kinds: Iterable<EdgeKind>): EdgeKind[] {
  return [...new Set(kinds)].sort((a, b) => KIND_ORDER.indexOf(a) - KIND_ORDER.indexOf(b));
}

/**
 * The write verbs that start the flow behind a `triggers` edge. Absent means the builder could not
 * narrow it down, and then every write counts — under-reporting a loop is the expensive error.
 */
export function refiresOf(edge: GraphEdge | undefined): readonly EdgeKind[] {
  return edge?.refiredBy ?? WRITE_KINDS;
}

/** One id per edge: the builder merges edges with the same ends and kind into one. */
export function edgeKey(edge: Pick<GraphEdge, "from" | "kind" | "to">): string {
  return `${edge.from}|${edge.to}|${edge.kind}`;
}
