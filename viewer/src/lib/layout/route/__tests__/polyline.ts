import type { Point, Rect } from "../../geometry";

/**
 * The corners of a routed path. `roundedPath` writes each bend as a quadratic curve whose control
 * point is the original corner, so reading every coordinate pair gives back the orthogonal route
 * (with a few extra points on its straight runs).
 */
export function polyline(path: string): Point[] {
  const numbers = (path.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const points: Point[] = [];
  for (let i = 0; i + 1 < numbers.length; i += 2)
    points.push({ x: numbers[i] ?? 0, y: numbers[i + 1] ?? 0 });
  return points;
}

export interface Segment {
  from: Point;
  to: Point;
}

export function segments(path: string): Segment[] {
  const points = polyline(path);
  return points.slice(1).map((to, i) => ({ from: points[i] ?? to, to }));
}

const EPSILON = 0.5;

/** Whether the segment runs through the inside of the rect, not just along or up to its border. */
export function cutsRect({ from, to }: Segment, rect: Rect): boolean {
  const left = Math.min(from.x, to.x);
  const right = Math.max(from.x, to.x);
  const top = Math.min(from.y, to.y);
  const bottom = Math.max(from.y, to.y);
  return (
    left < rect.x + rect.width - EPSILON &&
    right > rect.x + EPSILON &&
    top < rect.y + rect.height - EPSILON &&
    bottom > rect.y + EPSILON
  );
}

const isVertical = (s: Segment): boolean => Math.abs(s.from.x - s.to.x) < EPSILON;
const isHorizontal = (s: Segment): boolean => Math.abs(s.from.y - s.to.y) < EPSILON;
const within = (value: number, a: number, b: number): boolean =>
  value > Math.min(a, b) + EPSILON && value < Math.max(a, b) - EPSILON;

/** Places where a horizontal run of one path passes through a vertical run of another. */
export function crossings(paths: readonly string[]): number {
  const runs = paths.map(segments);
  let count = 0;
  for (const [i, own] of runs.entries()) {
    for (const [j, other] of runs.entries()) {
      if (i === j) continue;
      for (const h of own.filter(isHorizontal)) {
        for (const v of other.filter(isVertical)) {
          if (within(v.from.x, h.from.x, h.to.x) && within(h.from.y, v.from.y, v.to.y)) count++;
        }
      }
    }
  }
  return count;
}
