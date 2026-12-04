import type { TileGrid, TileLink, Cell } from "./tiles";
import type { Point } from "../geometry";

import { simplify, centre } from "../geometry";
import { OVERVIEW } from "./constants";
import { tileRect } from "./tiles";

const { far: FAR } = OVERVIEW;

type Side = "bottom" | "right" | "left" | "top";

/** A vertical gutter runs left of column `index`, a horizontal one above row `index`. */
interface Gutter {
  axis: "h" | "v";
  index: number;
}

interface Port {
  cell: Cell;
  side: Side;
  /** The other tile's centre along this side; orders the ports on one side. */
  toward: number;
}

interface Plan {
  link: TileLink;
  exit: Port;
  entry: Port;
  /** The gutters the route runs along, in order; none between neighbours. */
  via: Gutter[];
}

interface Run {
  route: number;
  gutter: Gutter;
  from: number;
  to: number;
}

export interface TileRoute {
  link: TileLink;
  points: Point[];
}

const isVertical = (side: Side): boolean => side === "left" || side === "right";

function gutterLine({ axis, index }: Gutter): number {
  const { width, height } = FAR.tile;
  return index * ((axis === "v" ? width : height) + FAR.gap) - FAR.gap / 2;
}

/** A point's position along a gutter. */
const along = (gutter: Gutter, p: Point): number => (gutter.axis === "v" ? p.y : p.x);

function port(cell: Cell, side: Side, other: Cell): Port {
  const target = centre(tileRect(other));
  return { cell, side, toward: isVertical(side) ? target.y : target.x };
}

/**
 * Which sides and gutters a link takes. Neighbours connect straight across their gutter. Otherwise
 * the route leaves sideways into the vertical gutter towards the other tile; when that gutter
 * borders the other tile it enters sideways, else it turns into the horizontal gutter next to the
 * other tile's row and enters from above or below. Tiles in one row or one column use the gutter
 * along it.
 */
function plan(link: TileLink, a: Cell, b: Cell, grid: TileGrid): Plan {
  const rows = b.row - a.row;
  const columns = b.column - a.column;
  const ends = (exit: Side, entry: Side, via: Gutter[]): Plan => ({
    link,
    exit: port(a, exit, b),
    entry: port(b, entry, a),
    via,
  });

  if (columns === 0 && Math.abs(rows) === 1) {
    return rows > 0 ? ends("bottom", "top", []) : ends("top", "bottom", []);
  }
  if (rows === 0 && Math.abs(columns) === 1) {
    return columns > 0 ? ends("right", "left", []) : ends("left", "right", []);
  }
  if (rows === 0) {
    const isAbove = a.row > 0 || grid.rows === 1;
    const side = isAbove ? "top" : "bottom";
    return ends(side, side, [{ axis: "h", index: isAbove ? a.row : a.row + 1 }]);
  }
  if (columns === 0) {
    const isRight = a.column < grid.columns - 1 || grid.columns === 1;
    const side = isRight ? "right" : "left";
    return ends(side, side, [{ axis: "v", index: isRight ? a.column + 1 : a.column }]);
  }

  const isRight = columns > 0;
  const exit = isRight ? "right" : "left";
  const vertical: Gutter = { axis: "v", index: isRight ? a.column + 1 : a.column };
  if (Math.abs(columns) === 1) return ends(exit, isRight ? "left" : "right", [vertical]);
  const isDown = rows > 0;
  const horizontal: Gutter = { axis: "h", index: isDown ? b.row : b.row + 1 };
  return ends(exit, isDown ? "top" : "bottom", [vertical, horizontal]);
}

/**
 * Spreads the ports on one tile side along it. A straight route to a neighbour keeps the middle;
 * the others fan out towards where they go, the nearest innermost.
 *
 * Right and bottom sides use half steps, left and top sides whole ones: the two sides facing each
 * other across a gutter then never put a port at the same height, which would merge their routes.
 */
function portOffsets(plans: readonly Plan[]): Map<Port, number> {
  const bySide = new Map<string, Port[]>();
  for (const p of plans.flatMap(({ exit, entry }) => [exit, entry])) {
    const key = JSON.stringify([p.cell.row, p.cell.column, p.side]);
    bySide.set(key, [...(bySide.get(key) ?? []), p]);
  }

  const offsets = new Map<Port, number>();
  for (const ports of bySide.values()) {
    const [first] = ports;
    if (!first) continue;
    const middle = centre(tileRect(first.cell));
    const own = isVertical(first.side) ? middle.y : middle.x;
    const before = ports.filter((p) => p.toward < own - 1).sort((p, q) => q.toward - p.toward);
    const after = ports.filter((p) => p.toward > own + 1).sort((p, q) => p.toward - q.toward);
    const shift = first.side === "right" || first.side === "bottom" ? 0.5 : 0;
    const reach = Math.max(before.length, after.length, 1) - shift;
    const half = (isVertical(first.side) ? FAR.tile.height : FAR.tile.width) / 2;
    const step = Math.min(FAR.portGap, (half - FAR.radius) / reach);

    for (const p of ports) offsets.set(p, 0);
    for (const [i, p] of before.entries()) offsets.set(p, -(i + 1 - shift) * step);
    for (const [i, p] of after.entries()) offsets.set(p, (i + 1 - shift) * step);
  }
  return offsets;
}

function portPoint({ cell, side }: Port, offset: number): Point {
  const rect = tileRect(cell);
  const c = centre(rect);
  if (side === "left") return { x: rect.x, y: c.y + offset };
  if (side === "right") return { x: rect.x + rect.width, y: c.y + offset };
  if (side === "top") return { x: c.x + offset, y: rect.y };
  return { x: c.x + offset, y: rect.y + rect.height };
}

/**
 * Out of the exit port, along each gutter in turn (shifted by its lane), into the entry port.
 * Returns the corners and, per gutter, the stretch run along it.
 */
function trace(start: Point, end: Point, via: readonly Gutter[], lane: (g: Gutter) => number) {
  const points = [start];
  const runs: Omit<Run, "route">[] = [];
  let open: Omit<Run, "route" | "to"> | undefined;
  const close = (p: Point): void => {
    if (open) runs.push({ ...open, to: along(open.gutter, p) });
  };

  let at = start;
  for (const gutter of via) {
    const line = gutterLine(gutter) + lane(gutter);
    at = gutter.axis === "v" ? { x: line, y: at.y } : { x: at.x, y: line };
    close(at);
    open = { gutter, from: along(gutter, at) };
    points.push(at);
  }
  if (open) {
    const turn = open.gutter.axis === "v" ? { x: at.x, y: end.y } : { x: end.x, y: at.y };
    close(turn);
    points.push(turn);
  }
  points.push(end);
  return { points, runs };
}

const laneKey = (route: number, g: Gutter): string => JSON.stringify([route, g.axis, g.index]);

/**
 * Routes whose runs along one gutter overlap get different lanes, spread around its middle;
 * runs that do not overlap share a lane.
 */
function laneOffsets(runs: readonly Run[]): Map<string, number> {
  const byGutter = new Map<string, Run[]>();
  for (const run of runs) {
    const key = JSON.stringify([run.gutter.axis, run.gutter.index]);
    byGutter.set(key, [...(byGutter.get(key) ?? []), run]);
  }

  const offsets = new Map<string, number>();
  for (const list of byGutter.values()) {
    const spans = list
      .map((run) => ({ run, lo: Math.min(run.from, run.to), hi: Math.max(run.from, run.to) }))
      .sort((p, q) => p.lo - q.lo || p.hi - q.hi || p.run.route - q.run.route);
    const laneEnds: number[] = [];
    const lanes = spans.map(({ run, lo, hi }) => {
      // Runs this close count as overlapping: another gutter's lane can still move an end by as
      // much as half a gutter.
      const free = laneEnds.findIndex((end) => end + FAR.gap / 2 <= lo);
      const lane = free >= 0 ? free : laneEnds.length;
      laneEnds[lane] = hi;
      return { run, lane };
    });
    const count = laneEnds.length;
    const spacing = count > 1 ? Math.min(FAR.laneGap, (FAR.gap - 2 * FAR.radius) / (count - 1)) : 0;
    for (const { run, lane } of lanes) {
      offsets.set(laneKey(run.route, run.gutter), (lane - (count - 1) / 2) * spacing);
    }
  }
  return offsets;
}

/**
 * Orthogonal routes through the gutters of the tile grid, so that no route crosses a tile. Routes
 * on one tile side fan out along it; routes along one gutter take lanes side by side.
 */
export function routeTileEdges(grid: TileGrid, links: readonly TileLink[]): TileRoute[] {
  const plans = links.flatMap((link) => {
    const a = grid.cells.get(link.a);
    const b = grid.cells.get(link.b);
    return a && b ? [plan(link, a, b, grid)] : [];
  });
  const ports = portOffsets(plans);
  const drafts = plans.map((p) => ({
    ...p,
    start: portPoint(p.exit, ports.get(p.exit) ?? 0),
    end: portPoint(p.entry, ports.get(p.entry) ?? 0),
  }));

  // Lanes are decided on the runs through the gutters' middle lines: a lane shifts a run by a few
  // units only, so which runs overlap stays the same.
  const runs = drafts.flatMap((d, route) =>
    trace(d.start, d.end, d.via, () => 0).runs.map((run) => ({ ...run, route })),
  );
  const lanes = laneOffsets(runs);

  return drafts.map((d, route) => {
    const lane = (g: Gutter): number => lanes.get(laneKey(route, g)) ?? 0;
    return { link: d.link, points: simplify(trace(d.start, d.end, d.via, lane).points) };
  });
}
