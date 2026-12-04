import type { Rect } from "../geometry";
import type { Layout } from "../types";

import { midpointOfLongest, roundedPath, bounds } from "../geometry";
import { routeTileEdges } from "./tile-edges";
import { packColumns } from "./masonry";
import { OVERVIEW } from "./constants";

const { far: FAR } = OVERVIEW;

/** How strongly two solutions are tied, either way round; `weight` is how many relations. */
export interface TileLink {
  a: string;
  b: string;
  weight: number;
}

export interface TilesInput {
  /** Solution ids, in display order. */
  tiles: readonly string[];
  /** Several links per pair are merged into one edge. */
  links: readonly TileLink[];
  /** Width / height of the viewport; the grid is shaped towards it. */
  aspect: number;
}

export interface Cell {
  row: number;
  column: number;
}

export interface TileGrid {
  columns: number;
  rows: number;
  cells: ReadonlyMap<string, Cell>;
}

export function tileRect({ row, column }: Cell): Rect {
  const { width, height } = FAR.tile;
  return { x: column * (width + FAR.gap), y: row * (height + FAR.gap), width, height };
}

/** One link per pair, weights added up; `a` is the tile earlier in the input. */
function mergeLinks(tiles: readonly string[], links: readonly TileLink[]): TileLink[] {
  const order = new Map(tiles.map((id, index) => [id, index]));
  const merged = new Map<string, TileLink>();
  for (const link of links) {
    const i = order.get(link.a);
    const j = order.get(link.b);
    if (i === undefined || j === undefined) {
      throw new Error(`Link ${link.a} – ${link.b} names a solution without a tile`);
    }
    if (i === j) continue;
    const [a, b] = i < j ? [link.a, link.b] : [link.b, link.a];
    const key = JSON.stringify([a, b]);
    const weight = (merged.get(key)?.weight ?? 0) + link.weight;
    merged.set(key, { a, b, weight });
  }
  return [...merged.values()];
}

interface Weights {
  between: (a: string, b: string) => number;
  total: (id: string) => number;
}

function weights(links: readonly TileLink[]): Weights {
  const pairs = new Map<string, number>();
  const totals = new Map<string, number>();
  for (const { a, b, weight } of links) {
    pairs.set(JSON.stringify([a, b]), weight);
    pairs.set(JSON.stringify([b, a]), weight);
    totals.set(a, (totals.get(a) ?? 0) + weight);
    totals.set(b, (totals.get(b) ?? 0) + weight);
  }
  return {
    between: (a, b) => pairs.get(JSON.stringify([a, b])) ?? 0,
    total: (id) => totals.get(id) ?? 0,
  };
}

const manhattan = (p: Cell, q: Cell): number =>
  Math.abs(p.row - q.row) + Math.abs(p.column - q.column);

/** The unplaced tile most strongly linked to the placed ones; more links overall, then input order. */
function nextTile(
  tiles: readonly string[],
  placed: ReadonlyMap<string, Cell>,
  w: Weights,
): undefined | string {
  const toPlaced = (id: string): number =>
    [...placed.keys()].reduce((sum, other) => sum + w.between(id, other), 0);
  const isStronger = (a: string, b: string): boolean =>
    toPlaced(a) > toPlaced(b) || (toPlaced(a) === toPlaced(b) && w.total(a) > w.total(b));

  let best: undefined | string;
  for (const id of tiles) {
    if (placed.has(id)) continue;
    if (best === undefined || isStronger(id, best)) best = id;
  }
  return best;
}

/** The free cell with the least weighted distance to the tile's placed partners; nearer the middle on a tie. */
function bestCell(
  id: string,
  free: readonly Cell[],
  placed: ReadonlyMap<string, Cell>,
  w: Weights,
  middle: { row: number; column: number },
): undefined | Cell {
  const cost = (cell: Cell): number =>
    [...placed].reduce((sum, [other, at]) => sum + w.between(id, other) * manhattan(cell, at), 0);
  const fromMiddle = (cell: Cell): number =>
    (cell.row - middle.row) ** 2 + (cell.column - middle.column) ** 2;
  const isCloser = (a: Cell, b: Cell): boolean =>
    cost(a) < cost(b) || (cost(a) === cost(b) && fromMiddle(a) < fromMiddle(b));

  let best: undefined | Cell;
  for (const cell of free) {
    if (best === undefined || isCloser(cell, best)) best = cell;
  }
  return best;
}

/**
 * Greedy placement. The strongest link's two ends go first, the one with more links in the middle;
 * then always the tile most strongly linked to what is placed, into its best cell. Tiles without
 * any link fill what is left in reading order.
 */
function arrange(tiles: readonly string[], links: readonly TileLink[], columns: number): TileGrid {
  const rows = Math.ceil(tiles.length / columns);
  const free = tiles.map((_, i) => ({ row: Math.floor(i / columns), column: i % columns }));
  const middle = { row: (rows - 1) / 2, column: (columns - 1) / 2 };
  const w = weights(links);
  const placed = new Map<string, Cell>();

  const strongest = links.reduce<undefined | TileLink>(
    (best, link) => (!best || link.weight > best.weight ? link : best),
    undefined,
  );
  const seed = strongest ? [strongest.a, strongest.b] : [];
  if (strongest && w.total(strongest.b) > w.total(strongest.a)) seed.reverse();

  let id = seed.shift() ?? nextTile(tiles, placed, w);
  while (id !== undefined) {
    const cell = w.total(id) > 0 ? bestCell(id, free, placed, w, middle) : free[0];
    if (!cell) break;
    placed.set(id, cell);
    free.splice(free.indexOf(cell), 1);
    id = seed.shift() ?? nextTile(tiles, placed, w);
  }
  return { columns, rows, cells: placed };
}

/**
 * The far level of the overview: one tile per solution in a grid shaped towards the viewport,
 * strongly linked solutions next to each other, and one edge per linked pair routed through the
 * gutters, carrying the number of links it stands for.
 */
export function layoutTiles({ tiles, links, aspect }: TilesInput): Layout {
  const merged = mergeLinks(tiles, links);
  const { columns } = packColumns(tiles, {
    height: () => FAR.tile.height,
    width: FAR.tile.width,
    gap: FAR.gap,
    aspect,
  });
  const grid = arrange(tiles, merged, columns);
  const nodes = [...grid.cells].map(([id, cell]) => ({ id, rect: tileRect(cell) }));
  const routes = routeTileEdges(grid, merged);

  return {
    nodes,
    edges: routes.map(({ link, points }) => ({
      id: `${link.a}|${link.b}`,
      from: link.a,
      to: link.b,
      path: roundedPath(points, FAR.radius),
      labelAt: midpointOfLongest(points),
      count: link.weight,
    })),
    bounds: bounds([
      ...nodes.map((node) => node.rect),
      ...routes.flatMap(({ points }) => points.map((p) => ({ ...p, width: 0, height: 0 }))),
    ]),
  };
}
