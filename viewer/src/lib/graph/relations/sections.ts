import type { GraphEdge, GraphNode, EdgeKind } from "@shared/types";

import type { EdgeGroup } from "@/lib/meta";

import { EDGE_GROUPS, EDGE_META } from "@/lib/meta";

import type { GraphModel } from "../model";

import { sortKinds, collator } from "../util";

export type Direction = "out" | "in";

/** One neighbour in a section: every edge of the section between it and the node, merged. */
export interface RelationEntry {
  node: GraphNode;
  kinds: EdgeKind[];
  conditions: string[];
  actions: string[];
}

export interface RelationSection {
  group: EdgeGroup;
  /** Whether the edges point at the node or away from it: callers and called flows differ. */
  direction: Direction;
  /** By label; the section's count is their number. */
  entries: RelationEntry[];
}

/**
 * The node's edges grouped by what the filter calls them (`EDGE_META[kind].group`) and their
 * direction, one entry per neighbour. In `EDGE_GROUPS` order, incoming before outgoing; empty
 * sections are left out. `contains` is included: it is all a site has.
 */
export function relationSections(model: GraphModel, id: string): RelationSection[] {
  const sections = new Map<string, RelationSection>();
  const add = (direction: Direction, edges: readonly GraphEdge[] | undefined): void => {
    for (const edge of edges ?? []) {
      const other = model.nodes.get(direction === "out" ? edge.to : edge.from);
      if (!other || other.id === id) continue;

      const group = EDGE_META[edge.kind].group;
      const key = `${group}|${direction}`;
      const section = sections.get(key) ?? { group, direction, entries: [] };
      sections.set(key, section);

      let entry = section.entries.find((candidate) => candidate.node === other);
      if (!entry) {
        entry = { node: other, kinds: [], conditions: [], actions: [] };
        section.entries.push(entry);
      }
      entry.kinds = sortKinds([...entry.kinds, edge.kind]);
      entry.conditions.push(...(edge.conditions ?? []));
      entry.actions.push(...(edge.actions ?? []));
    }
  };
  add("in", model.incoming.get(id));
  add("out", model.outgoing.get(id));

  const compare = collator(model.graph.locale).compare;
  for (const section of sections.values()) {
    section.entries.sort((a, b) => compare(a.node.label, b.node.label));
  }
  return [...sections.values()].sort(
    (a, b) =>
      EDGE_GROUPS.indexOf(a.group) - EDGE_GROUPS.indexOf(b.group) ||
      Number(a.direction === "out") - Number(b.direction === "out"),
  );
}
