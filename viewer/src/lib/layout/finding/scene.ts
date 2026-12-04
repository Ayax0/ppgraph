import type { GraphEdge, EdgeKind } from "@shared/types";

import type { GraphModel, Finding } from "@/lib/graph";

import { sortKinds, collator } from "@/lib/graph/util";
import { EDGE_GROUPS, EDGE_META } from "@/lib/meta";

import type { RoutedEdge, PlacedNode, Layout } from "../types";
import type { Point, Rect } from "../geometry";

import { roundedPath, centre, bounds } from "../geometry";
import { routeEdges, ROUTE } from "../route";

/** At most this many neighbours on either side; the rest is only counted. */
export const SIDE_LIMIT = 4;

/** Sizes of the finding's diagram, in world units (the mockup at 100 %). */
export const DIAGRAM = {
  node: { width: 152, height: 44 },
  /** Room for a verb on a straight edge; three columns still fit a detail pane at 100 %. */
  gutter: 80,
  gap: 12,
  /** A loop runs `drop` below the nodes it joins, each further one a `step` lower and wider. */
  loop: { drop: 32, step: 14, inset: 28 },
  /** Half an edge label's height: what a loop's label needs below its line. */
  labelHalf: 9,
} as const;

/** All relations between two nodes of the diagram, drawn as one edge. */
export interface SceneEdge {
  id: string;
  from: string;
  to: string;
  /** In reading order; the first decides the stroke. */
  kinds: EdgeKind[];
  actions: string[];
  /** From the centre back into the node it is started by: drawn as a loop beneath both. */
  loop: boolean;
  /** Between two nodes the finding names (the self-trigger itself). */
  involved: boolean;
}

/** What a finding's diagram shows: its node in the middle, what leads in left, what it reaches right. */
export interface FindingScene {
  centre: string;
  left: string[];
  right: string[];
  edges: SceneEdge[];
  /** Neighbours left out to keep the picture small. */
  hidden: number;
}

const relationsOf = (edges: readonly GraphEdge[] | undefined): GraphEdge[] =>
  (edges ?? []).filter((edge) => edge.kind !== "contains" && edge.from !== edge.to);

/** Where an edge kind sits in the filter's order: triggers first, then writes, reads, … */
const kindRank = (kind: EdgeKind): number => EDGE_GROUPS.indexOf(EDGE_META[kind].group);

/**
 * The finding's node with its direct neighbours, `contains` left out. A node on both sides is
 * drawn once: a flow's trigger source stays left and the flow's write back into it becomes a
 * loop; a flow a list starts stays right, and its write back runs against the flow of the
 * picture. The nodes the finding names come first on their side, the others by kind and name.
 */
export function findingScene(model: GraphModel, finding: Finding): FindingScene {
  const centreId = finding.nodes[0] ?? "";
  const isFlow = model.nodes.get(centreId)?.type === "flow";
  const incoming = relationsOf(model.incoming.get(centreId));
  const outgoing = relationsOf(model.outgoing.get(centreId));

  const sources = new Set(incoming.map((edge) => edge.from));
  const targets = new Set(outgoing.map((edge) => edge.to));
  const both = new Set([...sources].filter((id) => targets.has(id)));

  const compare = collator(model.graph.locale).compare;
  const rankOf = (id: string): number =>
    Math.min(
      ...[...incoming, ...outgoing]
        .filter((edge) => edge.from === id || edge.to === id)
        .map((edge) => kindRank(edge.kind)),
    );
  const order = (ids: Iterable<string>): string[] =>
    [...ids].sort(
      (a, b) =>
        Number(finding.nodes.includes(b)) - Number(finding.nodes.includes(a)) ||
        rankOf(a) - rankOf(b) ||
        compare(model.nodes.get(a)?.label ?? a, model.nodes.get(b)?.label ?? b),
    );

  const leftAll = order([...sources].filter((id) => isFlow || !both.has(id)));
  const rightAll = order([...targets].filter((id) => !isFlow || !both.has(id)));
  const left = leftAll.slice(0, SIDE_LIMIT);
  const right = rightAll.slice(0, SIDE_LIMIT);
  const shown = new Set([centreId, ...left, ...right]);

  const merged = new Map<string, SceneEdge>();
  for (const edge of [...incoming, ...outgoing]) {
    if (!shown.has(edge.from) || !shown.has(edge.to)) continue;
    const id = `${edge.from}|${edge.to}`;
    const known = merged.get(id);
    if (known) {
      known.kinds = sortKinds([...known.kinds, edge.kind]);
      known.actions = [...new Set([...known.actions, ...(edge.actions ?? [])])];
      continue;
    }
    merged.set(id, {
      id,
      from: edge.from,
      to: edge.to,
      kinds: [edge.kind],
      actions: [...(edge.actions ?? [])],
      loop: isFlow && edge.from === centreId && left.includes(edge.to),
      involved:
        finding.nodes.length > 1 &&
        finding.nodes.includes(edge.from) &&
        finding.nodes.includes(edge.to),
    });
  }

  return {
    centre: centreId,
    left,
    right,
    edges: [...merged.values()],
    hidden: leftAll.length - left.length + rightAll.length - right.length,
  };
}

/** The scene placed: columns side by side, edges routed through the gutters, loops beneath. */
export interface SceneLayout extends Layout {
  /** How far the loops and their labels reach below the lowest node. */
  below: number;
}

function placeColumn(ids: readonly string[], x: number): PlacedNode[] {
  const { width, height } = DIAGRAM.node;
  const total = ids.length * height + (ids.length - 1) * DIAGRAM.gap;
  const top = height / 2 - total / 2;
  return ids.map((id, i) => ({
    id,
    rect: { x, y: top + i * (height + DIAGRAM.gap), width, height },
  }));
}

function loopPath(
  from: Rect,
  to: Rect,
  index: number,
): { path: string; labelAt: Point; low: number } {
  const { drop, step, inset } = DIAGRAM.loop;
  const low = Math.max(from.y + from.height, to.y + to.height) + drop + index * step;
  const start = { x: from.x + inset + index * step, y: from.y + from.height };
  const end = { x: to.x + to.width / 2 - index * step, y: to.y + to.height };
  const points = [start, { x: start.x, y: low }, { x: end.x, y: low }, end];
  return {
    path: roundedPath(points, ROUTE.radius),
    labelAt: { x: (start.x + end.x) / 2, y: low },
    low,
  };
}

export function layoutScene(scene: FindingScene): SceneLayout {
  const columns = [scene.left, [scene.centre], scene.right].filter((ids) => ids.length);
  const step = DIAGRAM.node.width + DIAGRAM.gutter;
  const nodes = columns.flatMap((ids, i) => placeColumn(ids, i * step));
  const rects = new Map(nodes.map((node) => [node.id, node.rect]));
  const columnOf = new Map(columns.flatMap((ids, i) => ids.map((id) => [id, i] as const)));

  const straight = scene.edges.filter((edge) => !edge.loop);
  const route = routeEdges({
    columns: columns.map((_, i) => ({ x: i * step, width: DIAGRAM.node.width })),
    anchors: nodes.map((node) => ({
      id: node.id,
      column: columnOf.get(node.id) ?? 0,
      rect: node.rect,
    })),
    edges: straight.map((edge) => ({
      id: edge.id,
      from: edge.from,
      to: edge.to,
      key: EDGE_META[edge.kinds[0] ?? "other"].style,
    })),
  });

  // A word fits on an edge only where it has its gutter to itself.
  const gutterOf = (edge: SceneEdge): number =>
    Math.min(columnOf.get(edge.from) ?? 0, columnOf.get(edge.to) ?? 0);
  const perGutter = new Map<number, number>();
  for (const edge of straight)
    perGutter.set(gutterOf(edge), (perGutter.get(gutterOf(edge)) ?? 0) + 1);

  const routed = route.edges.map((routedEdge, i): RoutedEdge => {
    const edge = straight[i];
    if (!edge || perGutter.get(gutterOf(edge)) !== 1) return routedEdge;
    const other = rects.get(edge.from === scene.centre ? edge.to : edge.from);
    const x = gutterOf(edge) * step + DIAGRAM.node.width + DIAGRAM.gutter / 2;
    return other ? { ...routedEdge, labelAt: { x, y: centre(other).y } } : routedEdge;
  });

  const nodesBottom = Math.max(...nodes.map((node) => node.rect.y + node.rect.height));
  let lowest = nodesBottom;
  const loops = scene.edges
    .filter((edge) => edge.loop)
    .flatMap((edge, index): RoutedEdge[] => {
      const from = rects.get(edge.from);
      const to = rects.get(edge.to);
      if (!from || !to) return [];
      const { path, labelAt, low } = loopPath(from, to, index);
      lowest = Math.max(lowest, low + DIAGRAM.labelHalf);
      return [{ id: edge.id, from: edge.from, to: edge.to, path, labelAt }];
    });

  const frame = bounds(nodes.map((node) => node.rect));
  return {
    nodes,
    edges: [...routed, ...loops],
    bounds: { ...frame, height: lowest - frame.y },
    below: lowest - nodesBottom,
  };
}
