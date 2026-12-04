import type { RouteAnchor, EdgeInput } from "../route";
import type { Point, Rect, Size } from "../geometry";
import type { PlacedNode } from "../types";
import type { FlowItem } from "./types";

/** A group's box, measured from the mockup: the header, then rows with a little air around. */
export const GROUP_BOX = { header: 44, row: 30, padding: 3 } as const;

/** An item with its size settled and its rows split into shown and hidden. */
export interface Measured {
  id: string;
  isGroup: boolean;
  width: number;
  height: number;
  rows: readonly string[];
  hidden: readonly string[];
}

export interface ItemDefaults {
  node: Size;
  groupWidth: number;
  /** Rows a collapsed group still shows. */
  preview: number;
}

export function measure(item: FlowItem, defaults: ItemDefaults): Measured {
  if (!("rows" in item)) {
    return {
      id: item.id,
      isGroup: false,
      width: item.width ?? defaults.node.width,
      height: item.height ?? defaults.node.height,
      rows: [],
      hidden: [],
    };
  }
  const shown = item.expanded ? item.rows.length : Math.min(defaults.preview, item.rows.length);
  const { header, row, padding } = GROUP_BOX;
  return {
    id: item.id,
    isGroup: true,
    width: item.width ?? defaults.groupWidth,
    height: header + (shown ? 2 * padding + shown * row : 0),
    rows: item.rows.slice(0, shown),
    hidden: item.rows.slice(shown),
  };
}

/** What an edge can end at inside the item, relative to its top-left: header (or box), rows. */
function anchorRects(item: Measured): { id: string; rect: Rect }[] {
  const { header, row, padding } = GROUP_BOX;
  const head = {
    id: item.id,
    rect: { x: 0, y: 0, width: item.width, height: item.isGroup ? header : item.height },
  };
  const rows = item.rows.map((id, i) => ({
    id,
    rect: { x: 0, y: header + padding + i * row, width: item.width, height: row },
  }));
  return [head, ...rows];
}

/** Whom an id is drawn as, and where its anchor's middle sits below the item's top. */
export interface Owner {
  item: Measured;
  id: string;
  centre: number;
}

/** Every id an edge may name, hidden rows included (they are drawn as their group). */
export function ownersOf(items: readonly Measured[]): Map<string, Owner> {
  const owners = new Map<string, Owner>();
  for (const item of items) {
    for (const { id, rect } of anchorRects(item))
      owners.set(id, { item, id, centre: rect.y + rect.height / 2 });
    const head = owners.get(item.id);
    if (!head) continue;
    for (const id of item.hidden) owners.set(id, head);
  }
  return owners;
}

export function ownerOf(owners: ReadonlyMap<string, Owner>, id: string, edge: string): Owner {
  const owner = owners.get(id);
  if (!owner) throw new Error(`Edge "${edge}" ends at "${id}", which is not laid out`);
  return owner;
}

/** The edges as drawn: an end at a hidden row moves to its group. */
export function resolveEdges(
  edges: readonly EdgeInput[],
  owners: ReadonlyMap<string, Owner>,
): EdgeInput[] {
  return edges.map((edge) => ({
    ...edge,
    from: ownerOf(owners, edge.from, edge.id).id,
    to: ownerOf(owners, edge.to, edge.id).id,
  }));
}

export interface PlacedItem {
  /** The item, then its shown rows as children. */
  nodes: PlacedNode[];
  anchors: RouteAnchor[];
  box: Rect;
}

export function placeItem(item: Measured, at: Point, column: number): PlacedItem {
  const box = { ...at, width: item.width, height: item.height };
  const relative = anchorRects(item);
  return {
    box,
    nodes: [
      { id: item.id, rect: box },
      ...relative.slice(1).map(({ id, rect }) => ({ id, rect, parent: item.id })),
    ],
    anchors: relative.map(({ id, rect }) => ({
      id,
      column,
      rect: { ...rect, x: rect.x + at.x, y: rect.y + at.y },
    })),
  };
}
