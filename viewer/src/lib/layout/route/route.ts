import type { RouteAnchor, RouteResult, EdgeBundle, RouteInput, EdgeInput, Span } from "./types";
import type { GutterSpan, LegEnd, Leg } from "./tracks";
import type { RoutedEdge } from "../types";
import type { Port, Side } from "./ports";

import { roundedPath, type Point, type Rect, simplify, centre, bounds } from "../geometry";
import { spreadPorts, portOf, sideX } from "./ports";
import { assignTracks } from "./tracks";
import { ROUTE } from "./constants";

/** One edge on its way through the routing steps. */
interface Plan {
  edge: EdgeInput;
  source: RouteAnchor;
  target: RouteAnchor;
  exit: Port;
  entry: Port;
  legs: Leg[];
}

function gutterSpan(columns: readonly Span[], index: number): GutterSpan {
  const before = columns[index];
  const after = columns[index + 1];
  const left = before ? before.x + before.width : (after?.x ?? 0) - ROUTE.endGutter;
  return { left, right: after?.x ?? left + ROUTE.endGutter };
}

/**
 * Forward edges leave the source's right side and enter the target's left side; edges to an
 * earlier column leave left and enter right; edges within one column loop through the gutter on
 * its right. Ports are keyed by direction and edge key, so a write never shares a port with a
 * delete or with an edge running the other way.
 */
function planEdge(
  edge: EdgeInput,
  index: number,
  anchors: ReadonlyMap<string, RouteAnchor>,
  ports: Map<string, Port>,
): Plan {
  const source = anchors.get(edge.from);
  const target = anchors.get(edge.to);
  if (!source || !target) throw new Error(`Edge "${edge.id}" ends at an unknown anchor`);

  const key = edge.key ?? "";
  const exitSide: Side = target.column < source.column ? "left" : "right";
  const entrySide: Side = target.column > source.column ? "left" : "right";
  const exit = portOf(ports, "out", source, exitSide, key);
  const entry = portOf(ports, "in", target, entrySide, key);
  exit.edges.push(index);
  exit.far.push(centre(target.rect).y);
  entry.edges.push(index);
  entry.far.push(centre(source.rect).y);
  return { edge, source, target, exit, entry, legs: [] };
}

/**
 * A horizontal detour across the columns `from`..`to`: the free height nearest to the wanted
 * one, clear of every obstacle there and of the detours found before.
 */
function bandFinder(obstacles: readonly Rect[]) {
  const taken: Rect[] = [];
  const gap = ROUTE.bandClearance;
  return (from: number, to: number, wanted: number): number => {
    const blocking = [...obstacles, ...taken].filter(
      (rect) => rect.x < to && rect.x + rect.width > from,
    );
    const isFree = (y: number): boolean =>
      blocking.every((rect) => y <= rect.y - gap || y >= rect.y + rect.height + gap);
    const candidates = [
      wanted,
      ...blocking.flatMap((rect) => [rect.y - gap, rect.y + rect.height + gap]),
    ];
    const [best = wanted] = candidates
      .filter(isFree)
      .sort((a, b) => Math.abs(a - wanted) - Math.abs(b - wanted) || a - b);
    taken.push({ x: from, y: best, width: to - from, height: 0 });
    return best;
  };
}

const leg = (gutter: number, first: LegEnd, second: LegEnd): Leg => ({
  gutter,
  ends: [first, second],
  x: 0,
});

/**
 * The vertical runs of an edge. Next to each other: one run in the gutter between them. Further
 * apart: a run beside each end and a detour between, around everything in the columns it passes.
 */
function legsOf(plan: Plan, columns: readonly Span[], band: ReturnType<typeof bandFinder>): Leg[] {
  const { exit, entry } = plan;
  const from = plan.source.column;
  const to = plan.target.column;
  const start = (toward: Side): LegEnd => ({ y: exit.y, toward, port: exit });
  const end = (toward: Side): LegEnd => ({ y: entry.y, toward, port: entry });

  if (to === from) return [leg(from, start("left"), end("left"))];
  if (to === from + 1) return [leg(from, start("left"), end("right"))];
  if (to === from - 1) return [leg(to, start("right"), end("left"))];

  const forward = to > from;
  const first = columns[forward ? from + 1 : to + 1];
  const last = columns[forward ? to - 1 : from - 1];
  const y = band(first?.x ?? 0, (last?.x ?? 0) + (last?.width ?? 0), (exit.y + entry.y) / 2);
  if (forward) {
    return [
      leg(from, start("left"), { y, toward: "right" }),
      leg(to - 1, { y, toward: "left" }, end("right")),
    ];
  }
  return [
    leg(from - 1, start("right"), { y, toward: "left" }),
    leg(to, { y, toward: "right" }, end("left")),
  ];
}

function pointsOf(plan: Plan): Point[] {
  const start = { x: sideX(plan.source.rect, plan.exit.side), y: plan.exit.y };
  const end = { x: sideX(plan.target.rect, plan.entry.side), y: plan.entry.y };
  const runs = plan.legs.flatMap((part) => part.ends.map((point) => ({ x: part.x, y: point.y })));
  return simplify([start, ...runs, end]);
}

interface Interval {
  low: number;
  high: number;
}

const extent = (part: Leg): Interval => ({
  low: Math.min(part.ends[0].y, part.ends[1].y),
  high: Math.max(part.ends[0].y, part.ends[1].y),
});

/** The longest piece of `range` that none of `others` covers. */
function longestFree(range: Interval, others: readonly Interval[]): Interval {
  let best: Interval = { low: range.low, high: range.low };
  let cursor = range.low;
  const consider = (high: number): void => {
    if (high - cursor > best.high - best.low) best = { low: cursor, high };
  };
  for (const other of [...others].sort((a, b) => a.low - b.low)) {
    if (other.high <= cursor || other.low >= range.high) continue;
    consider(Math.max(cursor, other.low));
    cursor = Math.max(cursor, other.high);
  }
  consider(range.high);
  return best;
}

/**
 * Where an aggregated edge shows its count: on the part of its trunk it has to itself, so the
 * badge cannot be read as the count of a bundle; on its whole trunk when another edge covers
 * all of it. An edge with (almost) no vertical run shows it where it crosses the trunk's line:
 * the stubs next to a node are too short for a badge in a narrow gutter.
 */
function ownLabel(plan: Plan, netOf: ReadonlyMap<Leg, Leg[]>): Point {
  const start = { x: sideX(plan.source.rect, plan.exit.side), y: plan.exit.y };
  const [first] = plan.legs;
  if (!first) return start;
  const others = (netOf.get(first) ?? []).filter((part) => part !== first);
  const free = longestFree(extent(first), others.map(extent));
  const run = free.high - free.low >= ROUTE.labelSpan ? free : extent(first);
  if (run.high - run.low >= ROUTE.labelSpan) return { x: first.x, y: (run.low + run.high) / 2 };
  return { x: first.x, y: start.y };
}

function bundleOf(port: Port, plans: readonly Plan[]): EdgeBundle | undefined {
  const members = port.edges.flatMap((index) => plans[index] ?? []);
  const [first] = members;
  if (!first || members.length < 2) return undefined;
  const trunk = port.direction === "out" ? first.legs[0] : first.legs.at(-1);
  const x = sideX(port.anchor.rect, port.side);
  return {
    id: port.id,
    edges: members.map((plan) => plan.edge.id),
    count: members.reduce((sum, plan) => sum + (plan.edge.count ?? 1), 0),
    labelAt: { x: (x + (trunk?.x ?? x)) / 2, y: port.y },
  };
}

/**
 * Orthogonal routes for a left-to-right diagram of columns. Edges bend only in the gutters
 * between columns, with rounded corners; edges sharing a port run on one trunk and split late;
 * edges that skip columns detour around what lies between. Positions are not touched.
 */
export function routeEdges(input: RouteInput): RouteResult {
  const anchors = new Map(input.anchors.map((anchor) => [anchor.id, anchor]));
  const ports = new Map<string, Port>();
  const plans = input.edges.map((edge, index) => planEdge(edge, index, anchors, ports));
  spreadPorts(ports.values());

  const band = bandFinder(input.obstacles ?? input.anchors.map((anchor) => anchor.rect));
  for (const plan of plans) plan.legs = legsOf(plan, input.columns, band);
  const netOf = assignTracks(
    plans.flatMap((plan) => plan.legs),
    (index) => gutterSpan(input.columns, index),
  );

  const corners: Rect[] = [];
  const edges = plans.map((plan): RoutedEdge => {
    const points = pointsOf(plan);
    corners.push(...points.map((point) => ({ ...point, width: 0, height: 0 })));
    const routed: RoutedEdge = {
      id: plan.edge.id,
      from: plan.source.id,
      to: plan.target.id,
      path: roundedPath(points, ROUTE.radius),
    };
    const count = plan.edge.count ?? 1;
    if (count <= 1) return routed;
    return { ...routed, count, labelAt: ownLabel(plan, netOf) };
  });

  const bundles = [...ports.values()].flatMap((port) => bundleOf(port, plans) ?? []);
  return { edges, bundles, bounds: bounds(corners) };
}
