import type { GraphEdge, GraphNode } from "@shared/types";

import type { ViewEdgeKind } from "@/lib/meta";

import type { GraphModel } from "../model";

import { isDataSource, solutionsOf, push } from "../util";

/** Why nothing passes through a flow right now: switched off, or nothing can start it. */
export type Dormancy = "disabled" | "dead";

/**
 * One drawing of a node in one solution's card.
 *
 * A flow or an app belongs to one solution; a list, table or site belongs wherever something
 * reaches it. Filing a shared list under one solution would leave every other card incomplete, so
 * it is drawn once per solution — instances of the same node, linked by `mirrors` edges and
 * selected together.
 */
export interface Instance {
  /** `instanceId(node.id, solution)`. */
  id: string;
  node: GraphNode;
  /** The card it is drawn in; `NO_SOLUTION` for the leftovers. */
  solution: string;
  /** How many cards draw the node; more than one means shared. */
  copies: number;
  dormant: Dormancy | null;
}

export interface InstanceEdge {
  id: string;
  /** Instance ids. */
  from: string;
  to: string;
  kind: ViewEdgeKind;
  /** The graph edge drawn; null for `mirrors`, which only the viewer has. */
  edge: GraphEdge | null;
  /** The ends never meet in one card, so the edge runs from one card into another. */
  crossing: boolean;
  /** One end is a dormant flow: nothing travels this edge as things stand. */
  dormant: boolean;
}

/** How strongly two solutions are tied: what the far level draws between their tiles. */
export interface SolutionLink {
  /** In `model.solutions` order. */
  a: string;
  b: string;
  /** Lists and tables both draw, plus edges crossing between the two cards. */
  weight: number;
}

export interface Instances {
  all: Instance[];
  byId: ReadonlyMap<string, Instance>;
  /** Every drawing of a node; the first is the one a link to the node points at. */
  byNode: ReadonlyMap<string, readonly Instance[]>;
  edges: InstanceEdge[];
  /** Strongest first. */
  links: SolutionLink[];
}

/**
 * Structural edges are never dormant: `contains` and `mirrors` are not something a flow does, so
 * they do not stop when one stops.
 */
const STRUCTURAL: ReadonlySet<ViewEdgeKind> = new Set(["contains", "mirrors"]);

export function instanceId(nodeId: string, solution: string): string {
  return `${nodeId}@@${solution}`;
}

export function buildInstances(model: GraphModel): Instances {
  const all: Instance[] = [];
  const byNode = new Map<string, Instance[]>();
  for (const node of model.graph.nodes) {
    const solutions = solutionsOf(node);
    const dormant = dormancy(model, node);
    for (const solution of solutions) {
      const id = instanceId(node.id, solution);
      const instance: Instance = { id, node, solution, copies: solutions.length, dormant };
      all.push(instance);
      push(byNode, node.id, instance);
    }
  }

  const byId = new Map(all.map((instance) => [instance.id, instance]));
  const edges = connect(model, byNode);
  return { all, byId, byNode, edges, links: solutionLinks(model, byId, edges) };
}

/**
 * A disabled flow is drawn hollow, a dead one (nothing calls its app trigger) keeps its fill and
 * carries its finding. Both are dormant for the edges: nothing travels through either. The
 * cascades still count them — what is off today can be on tomorrow.
 */
function dormancy(model: GraphModel, node: GraphNode): Dormancy | null {
  if (node.type !== "flow") return null;
  if (node.state === "disabled") return "disabled";
  const dead = model.findingsByNode.get(node.id)?.some((finding) => finding.kind === "deadTrigger");
  return dead ? "dead" : null;
}

function connect(
  model: GraphModel,
  byNode: ReadonlyMap<string, readonly Instance[]>,
): InstanceEdge[] {
  const edges: InstanceEdge[] = [];
  const add = (
    kind: ViewEdgeKind,
    a: Instance,
    b: Instance,
    edge: GraphEdge | null,
    crossing: boolean,
  ): void => {
    edges.push({
      id: `${a.id}->${b.id}|${kind}`,
      from: a.id,
      to: b.id,
      kind,
      edge,
      crossing,
      dormant: !STRUCTURAL.has(kind) && (a.dormant !== null || b.dormant !== null),
    });
  };

  for (const edge of model.graph.edges) {
    if (edge.from === edge.to) continue;
    const from = byNode.get(edge.from) ?? [];
    const to = byNode.get(edge.to) ?? [];

    // Drawn inside every card where both ends exist, so each card is complete on its own. Where
    // the two never meet in one card, once between their first drawings, across the cards.
    const pairs = from.flatMap((a) => {
      const b = to.find((candidate) => candidate.solution === a.solution);
      return b ? [{ a, b }] : [];
    });
    for (const { a, b } of pairs) add(edge.kind, a, b, edge, false);
    const [a] = from;
    const [b] = to;
    if (pairs.length === 0 && a && b) add(edge.kind, a, b, edge, true);
  }

  // "These are one thing": a chain, not a clique — n−1 quiet links instead of n(n−1)/2.
  for (const copies of byNode.values()) {
    for (const [index, b] of copies.entries()) {
      const a = copies[index - 1];
      if (a) add("mirrors", a, b, null, true);
    }
  }
  return edges;
}

function solutionLinks(
  model: GraphModel,
  byId: ReadonlyMap<string, Instance>,
  edges: readonly InstanceEdge[],
): SolutionLink[] {
  const order = new Map(model.solutions.map((solution, index) => [solution.id, index]));
  const links = new Map<string, SolutionLink>();
  const tie = (x: string, y: string): void => {
    if (x === y) return;
    const [a, b] = (order.get(x) ?? 0) <= (order.get(y) ?? 0) ? [x, y] : [y, x];
    const key = `${a}\n${b}`;
    const link = links.get(key) ?? { a, b, weight: 0 };
    link.weight++;
    links.set(key, link);
  };

  for (const node of model.graph.nodes) {
    if (!isDataSource(node)) continue;
    const solutions = solutionsOf(node);
    for (const [index, x] of solutions.entries())
      for (const y of solutions.slice(index + 1)) tie(x, y);
  }
  for (const edge of edges) {
    const from = byId.get(edge.from);
    const to = byId.get(edge.to);
    if (edge.crossing && edge.kind !== "mirrors" && from && to) tie(from.solution, to.solution);
  }

  return [...links.values()].sort(
    (x, y) =>
      y.weight - x.weight ||
      (order.get(x.a) ?? 0) - (order.get(y.a) ?? 0) ||
      (order.get(x.b) ?? 0) - (order.get(y.b) ?? 0),
  );
}
