import type { FlowNode, FlowItem } from "./types";
import type { EdgeInput, Span } from "../route";
import type { Measured, Owner } from "./items";
import type { Point } from "../geometry";
import type { Layout } from "../types";

import { resolveEdges, placeItem, ownersOf, ownerOf, measure } from "./items";
import { routeEdges } from "../route";
import { bounds } from "../geometry";
import { stackTops } from "./place";

/** Sizes and gaps of the impact cascade, measured from the mockup at 100 %. */
export const CASCADE = {
  node: { width: 180, height: 44 },
  /** A stack of similar flows; collapsed it still shows its first rows. */
  stack: { width: 208, preview: 3 },
  /** Between two stage columns; the trunks run in it, each a clear run away from both columns. */
  gutter: 88,
  /** Between two items of one column. */
  gap: 20,
  /** From a stage title's top to the topmost item. */
  titleGap: 26,
} as const;

export interface CascadeInput {
  /** Left to right: the changed node, the flows it starts, the lists they write, … */
  stages: readonly (readonly FlowItem[])[];
  /**
   * Nodes drawn once more where the chain returns into them or ends ("zurück in die Kette").
   * Each goes in the column after its last writer, opening a new column if needed.
   */
  ghosts?: readonly FlowNode[];
  edges: readonly EdgeInput[];
}

export interface CascadeColumn extends Span {
  /** Top-left of a left-aligned stage title; a header bar outside the canvas uses only `x`. */
  titleAt: Point;
}

export interface CascadeLayout extends Layout {
  /** One per column, left to right: stages first, then any a ghost opened. */
  columns: CascadeColumn[];
}

const DEFAULTS = {
  node: CASCADE.node,
  groupWidth: CASCADE.stack.width,
  preview: CASCADE.stack.preview,
};

const mean = (values: readonly number[]): undefined | number =>
  values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : undefined;

/** Stage items in their columns, ghosts added after their writers. */
function columnsOf(input: CascadeInput): Measured[][] {
  const columns = input.stages.map((stage) => stage.map((item) => measure(item, DEFAULTS)));
  const owners = ownersOf(columns.flat());
  const columnOf = new Map<string, number>();
  for (const [index, column] of columns.entries())
    for (const item of column) columnOf.set(item.id, index);

  for (const ghost of input.ghosts ?? []) {
    const writers = input.edges.flatMap((edge) => {
      const writer = edge.to === ghost.id ? owners.get(edge.from) : undefined;
      return writer ? (columnOf.get(writer.item.id) ?? []) : [];
    });
    const index = writers.length ? Math.max(...writers) + 1 : Math.max(columns.length - 1, 0);
    while (columns.length <= index) columns.push([]);
    columns[index]?.push(measure(ghost, DEFAULTS));
  }
  return columns;
}

interface Link {
  from: Owner;
  to: Owner;
}

/**
 * Column by column: order by the mean height of each item's predecessors (the barycentre, so
 * edges cross less), then place each as close to level with them as the order allows. Sorts
 * each column in place and returns the tops.
 */
function placeColumns(columns: Measured[][], links: readonly Link[]): Map<string, number> {
  const tops = new Map<string, number>();
  for (const [index, column] of columns.entries()) {
    const wishes = column.map((item) => {
      // Only earlier columns are placed yet, so links within or against the flow drop out here.
      const incoming = links.flatMap((link) => {
        const top = tops.get(link.from.item.id);
        if (link.to.item !== item || top === undefined) return [];
        const y = top + link.from.centre;
        return [{ y, top: y - link.to.centre }];
      });
      return {
        item,
        barycentre: mean(incoming.map((link) => link.y)),
        wanted: mean(incoming.map((link) => link.top)),
      };
    });
    wishes.sort((a, b) => (a.barycentre ?? Number.MAX_VALUE) - (b.barycentre ?? Number.MAX_VALUE));
    const placed = stackTops(
      wishes.map(({ item, wanted }) => ({ height: item.height, wanted })),
      CASCADE.gap,
    );
    for (const [i, { item }] of wishes.entries()) tops.set(item.id, placed[i] ?? 0);
    columns[index] = wishes.map(({ item }) => item);
  }
  return tops;
}

/**
 * The impact cascade: one column per stage, items stacked by their predecessors, edges routed
 * through the gutters. Returns the columns too, so a stage header can line up with them.
 */
export function layoutCascade(input: CascadeInput): CascadeLayout {
  const columns = columnsOf(input);
  const owners = ownersOf(columns.flat());
  const links = input.edges.map((edge) => ({
    from: ownerOf(owners, edge.from, edge.id),
    to: ownerOf(owners, edge.to, edge.id),
  }));
  const tops = placeColumns(columns, links);

  let x = 0;
  const spans = columns.map((column): Span => {
    const width = Math.max(0, ...column.map((item) => item.width));
    const span = { x, width };
    x += width + CASCADE.gutter;
    return span;
  });

  const placed = columns.flatMap((column, index) =>
    column.map((item) =>
      placeItem(item, { x: spans[index]?.x ?? 0, y: tops.get(item.id) ?? 0 }, index),
    ),
  );
  const boxes = placed.map((item) => item.box);
  const route = routeEdges({
    columns: spans,
    anchors: placed.flatMap((item) => item.anchors),
    obstacles: boxes,
    edges: resolveEdges(input.edges, owners),
  });

  // Detours may pass above the items; the titles stay clear of them.
  const extent = bounds(route.edges.length ? [...boxes, route.bounds] : boxes);
  const top = extent.y - CASCADE.titleGap;
  return {
    nodes: placed.flatMap((item) => item.nodes),
    edges: route.edges,
    bounds: extent,
    columns: spans.map((span) => ({ ...span, titleAt: { x: span.x, y: top } })),
  };
}
