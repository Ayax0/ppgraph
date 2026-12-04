/** The plane every layout works in: world units, y down, a rect's x/y is its top-left corner. */

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Rect extends Point, Size {}

export function distance(p: Point, q: Point): number {
  return Math.hypot(q.x - p.x, q.y - p.y);
}

export function centre(rect: Rect): Point {
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}

/** The smallest rect around all of them; a zero rect for none. */
export function bounds(rects: readonly Rect[]): Rect {
  if (!rects.length) return { x: 0, y: 0, width: 0, height: 0 };
  const minX = Math.min(...rects.map((r) => r.x));
  const minY = Math.min(...rects.map((r) => r.y));
  const maxX = Math.max(...rects.map((r) => r.x + r.width));
  const maxY = Math.max(...rects.map((r) => r.y + r.height));
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

function towards(from: Point, to: Point, r: number): Point {
  const length = distance(from, to) || 1;
  return { x: from.x + ((to.x - from.x) / length) * r, y: from.y + ((to.y - from.y) / length) * r };
}

const format = (p: Point): string => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;

/** An SVG path through the points with rounded corners. Repeated points are dropped. */
export function roundedPath(points: readonly Point[], radius: number): string {
  const keep = points.filter((p, i) => {
    const previous = points[i - 1];
    return !previous || Math.abs(p.x - previous.x) > 0.5 || Math.abs(p.y - previous.y) > 0.5;
  });
  const [first] = keep;
  const last = keep.at(-1);
  if (!first || !last || keep.length < 2) return "";

  let d = `M${format(first)}`;
  for (const [i, corner] of keep.entries()) {
    const previous = keep[i - 1];
    const next = keep[i + 1];
    if (!previous || !next) continue;
    const r = Math.min(radius, distance(previous, corner) / 2, distance(corner, next) / 2);
    d += `L${format(towards(corner, previous, r))}Q${format(corner)} ${format(towards(corner, next, r))}`;
  }
  return `${d}L${format(last)}`;
}

const EPSILON = 0.5;

function isCollinear(a: Point, b: Point, c: Point): boolean {
  const vertical = Math.abs(a.x - b.x) < EPSILON && Math.abs(b.x - c.x) < EPSILON;
  const horizontal = Math.abs(a.y - b.y) < EPSILON && Math.abs(b.y - c.y) < EPSILON;
  return vertical || horizontal;
}

/**
 * Drops repeated points and the middle of straight runs, so a route has a point only where it
 * turns: corners get rounded, and segments are whole for `midpointOfLongest`.
 */
export function simplify(points: readonly Point[]): Point[] {
  const kept: Point[] = [];
  for (const point of points) {
    let last = kept.at(-1);
    let beforeLast = kept.at(-2);
    // A run that doubles back on itself collapses too: orthogonal routes never mean to.
    while (last && beforeLast && isCollinear(beforeLast, last, point)) {
      kept.pop();
      last = beforeLast;
      beforeLast = kept.at(-2);
    }
    if (last && distance(last, point) < EPSILON) continue;
    kept.push(point);
  }
  return kept;
}

/** Where a label sits on an orthogonal route: halfway along its longest straight run. */
export function midpointOfLongest(points: readonly Point[]): undefined | Point {
  let best: undefined | Point;
  let longest = -1;
  for (const [i, to] of points.entries()) {
    const from = points[i - 1];
    if (!from || distance(from, to) <= longest) continue;
    longest = distance(from, to);
    best = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  }
  return best;
}
