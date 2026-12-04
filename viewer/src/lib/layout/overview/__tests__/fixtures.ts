import type { CardInput, EdgeInput, TileLink } from "..";
import type { Point, Rect } from "../../geometry";

/** Deterministic pseudo-random numbers in [0, 1) (mulberry32), so failures reproduce. */
export function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const between = (next: () => number, min: number, max: number): number =>
  min + Math.floor(next() * (max - min + 1));

/** `count` cards of varied size; ids are `s3`, `s3/app0`, `s3/flow4`, `s3/site1`, `s3/site1/list2`. */
export function syntheticCards(count: number, seed = 1): CardInput[] {
  const next = random(seed);
  return Array.from({ length: count }, (_, s) => {
    const id = `s${s}`;
    const ids = (kind: string, n: number): string[] =>
      Array.from({ length: n }, (_, i) => `${id}/${kind}${i}`);
    return {
      id,
      apps: ids("app", between(next, 0, 3)),
      flows: ids("flow", between(next, 1, 14)),
      sections: ids("site", between(next, 1, 5)).map((site) => ({
        id: site,
        items: Array.from({ length: between(next, 1, 5) }, (_, i) => `${site}/list${i}`),
      })),
    };
  });
}

/** Edges inside every card (flows to lists, apps to lists, flows to flows, lists to lists) and some across. */
export function syntheticEdges(cards: readonly CardInput[], seed = 2): EdgeInput[] {
  const next = random(seed);
  const pick = <T>(list: readonly T[]): undefined | T => list[Math.floor(next() * list.length)];
  const edges: EdgeInput[] = [];
  const add = (from: undefined | string, to: undefined | string): void => {
    if (from && to && from !== to) edges.push({ id: `e${edges.length}`, from, to });
  };

  for (const card of cards) {
    const chips = card.sections.flatMap((section) => section.items);
    for (const flow of card.flows) {
      add(flow, pick(chips));
      add(pick(chips), flow);
    }
    for (const app of card.apps) add(app, pick(chips));
    add(pick(card.flows), pick(card.flows));
    add(pick(chips), pick(chips));
  }
  for (let i = 0; i < cards.length; i++) {
    const [a, b] = [pick(cards), pick(cards)];
    if (a === b || !a || !b) continue;
    const chips = (card: CardInput): string[] => card.sections.flatMap((s) => s.items);
    add(pick(chips(a)), pick(chips(b)));
    add(pick(a.flows), pick(b.flows));
  }
  return edges;
}

/** `count` tiles `t0`…, with random links of weight 1–5. */
export function syntheticLinks(count: number, links: number, seed = 3): TileLink[] {
  const next = random(seed);
  return Array.from({ length: links }, () => ({
    a: `t${between(next, 0, count - 1)}`,
    b: `t${between(next, 0, count - 1)}`,
    weight: between(next, 1, 5),
  }));
}

/**
 * The corners of a route as `roundedPath` drew it: the start, every corner (the control point of
 * each rounding) and the end.
 */
export function corners(path: string): Point[] {
  const result: Point[] = [];
  const commands = [...path.matchAll(/([MLQ])([^MLQ]*)/g)];
  for (const [i, [, command, args = ""]] of commands.entries()) {
    const [x, y] = args.trim().split(/\s+/).map(Number);
    if (x === undefined || y === undefined) continue;
    const isLast = i === commands.length - 1;
    if (command === "M" || command === "Q" || isLast) result.push({ x, y });
  }
  return result;
}

export function segments(points: readonly Point[]): [Point, Point][] {
  const result: [Point, Point][] = [];
  for (const [i, to] of points.entries()) {
    const from = points[i - 1];
    if (from) result.push([from, to]);
  }
  return result;
}

/** Whether two rects share any area (touching edges do not count). */
export function overlaps(a: Rect, b: Rect): boolean {
  const eps = 0.01;
  return (
    a.x + eps < b.x + b.width &&
    b.x + eps < a.x + a.width &&
    a.y + eps < b.y + b.height &&
    b.y + eps < a.y + a.height
  );
}

/** Whether an axis-aligned segment passes through the inside of a rect (running along its border does not). */
export function crosses([p, q]: [Point, Point], rect: Rect): boolean {
  const line = {
    x: Math.min(p.x, q.x),
    y: Math.min(p.y, q.y),
    width: Math.abs(q.x - p.x),
    height: Math.abs(q.y - p.y),
  };
  const inner = {
    x: rect.x + 0.5,
    y: rect.y + 0.5,
    width: rect.width - 1,
    height: rect.height - 1,
  };
  return (
    line.x <= inner.x + inner.width &&
    inner.x <= line.x + line.width &&
    line.y <= inner.y + inner.height &&
    inner.y <= line.y + line.height
  );
}

export function isAxisAligned([p, q]: [Point, Point]): boolean {
  return Math.abs(p.x - q.x) < 0.11 || Math.abs(p.y - q.y) < 0.11;
}

/** Whether the point lies on the rect's outline. */
export function isOnBorder(p: Point, rect: Rect): boolean {
  const near = (a: number, b: number): boolean => Math.abs(a - b) < 0.11;
  const withinX = p.x >= rect.x - 0.11 && p.x <= rect.x + rect.width + 0.11;
  const withinY = p.y >= rect.y - 0.11 && p.y <= rect.y + rect.height + 0.11;
  const onVertical = (near(p.x, rect.x) || near(p.x, rect.x + rect.width)) && withinY;
  const onHorizontal = (near(p.y, rect.y) || near(p.y, rect.y + rect.height)) && withinX;
  return onVertical || onHorizontal;
}
