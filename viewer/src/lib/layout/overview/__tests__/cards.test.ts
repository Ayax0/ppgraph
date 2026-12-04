import { describe, expect, it } from "vitest";

import type { PlacedNode, Layout } from "../../types";
import type { Rect } from "../../geometry";

import {
  syntheticEdges,
  syntheticCards,
  isAxisAligned,
  isOnBorder,
  segments,
  overlaps,
  corners,
  crosses,
} from "./fixtures";
import { absoluteRects } from "../../rects";
import { layoutCards, OVERVIEW } from "..";
import { packColumns } from "../masonry";

const cards = syntheticCards(30);
const edges = syntheticEdges(cards);
const layout = layoutCards({ cards, edges, aspect: 16 / 10 });
const rects = absoluteRects(layout.nodes);

function rectOf(id: string): Rect {
  const rect = rects.get(id);
  if (!rect) throw new Error(`no rect for ${id}`);
  return rect;
}

const byId = new Map(layout.nodes.map((node) => [node.id, node]));

/** The card a node is drawn in: its topmost ancestor. */
function cardOf(id: string): string {
  let node = byId.get(id);
  while (node?.parent !== undefined) node = byId.get(node.parent);
  return node?.id ?? id;
}

function pairs<T>(list: readonly T[]): [T, T][] {
  return list.flatMap((a, i) => list.slice(i + 1).map((b): [T, T] => [a, b]));
}

describe("layoutCards", () => {
  const cardNodes = layout.nodes.filter((node) => node.parent === undefined);
  const items = new Set(
    cards.flatMap((card) => [
      ...card.apps,
      ...card.flows,
      ...card.sections.flatMap((section) => section.items),
    ]),
  );

  it("places every item of the big case: 30 cards, about 500 items", () => {
    expect(cardNodes).toHaveLength(30);
    expect(items.size).toBeGreaterThan(450);
    expect(layout.nodes.filter((node) => items.has(node.id))).toHaveLength(items.size);
  });

  it("never overlaps two cards", () => {
    for (const [a, b] of pairs(cardNodes))
      expect(overlaps(a.rect, b.rect), `${a.id} / ${b.id}`).toBe(false);
  });

  it("keeps every child inside its parent", () => {
    const outside = layout.nodes.filter((node) => {
      if (node.parent === undefined) return false;
      const parent = byId.get(node.parent);
      const { x, y, width, height } = node.rect;
      return (
        !parent ||
        x < 0 ||
        y < 0 ||
        x + width > parent.rect.width ||
        y + height > parent.rect.height
      );
    });
    expect(outside.map((node) => node.id)).toEqual([]);
  });

  it("lists a parent before its children", () => {
    const seen = new Set<string>();
    const early: string[] = [];
    for (const node of layout.nodes) {
      if (node.parent !== undefined && !seen.has(node.parent)) early.push(node.id);
      seen.add(node.id);
    }
    expect(early).toEqual([]);
  });

  it("never overlaps two items of a card, nor an app or flow with a section", () => {
    const byCard = new Map<string, PlacedNode[]>();
    for (const node of layout.nodes) {
      if (node.parent === undefined) continue;
      const card = cardOf(node.id);
      byCard.set(card, [...(byCard.get(card) ?? []), node]);
    }
    // Sections hold chips, so a chip inside its own section is fine; any other overlap is not.
    const clashes = [...byCard.values()].flatMap((members) =>
      pairs(members)
        .filter(([a, b]) => a.parent !== b.id && b.parent !== a.id)
        .filter(([a, b]) => overlaps(rectOf(a.id), rectOf(b.id)))
        .map(([a, b]) => `${a.id} / ${b.id}`),
    );
    expect(clashes).toEqual([]);
  });

  it("is deterministic", () => {
    expect(layoutCards({ cards, edges, aspect: 16 / 10 })).toEqual(layout);
  });

  it("packs towards the viewport's shape", () => {
    const ratio = ({ bounds }: Layout): number => bounds.width / bounds.height;
    const wide = layoutCards({ cards, aspect: 3 });
    const tall = layoutCards({ cards, aspect: 1 / 3 });
    expect(ratio(wide)).toBeGreaterThan(ratio(layout));
    expect(ratio(layout)).toBeGreaterThan(ratio(tall));
  });

  it("wraps flows into a new row once a row is full, and grows the card by that row", () => {
    const { perRow, height, rowGap } = OVERVIEW.slot;
    const card = (flows: number) => ({
      id: "c",
      apps: [],
      flows: Array.from({ length: flows }, (_, i) => `f${i}`),
      sections: [],
    });
    const full = layoutCards({ cards: [card(perRow)], aspect: 1 });
    const wrapped = layoutCards({ cards: [card(perRow + 1)], aspect: 1 });
    const last = wrapped.nodes.find((node) => node.id === `f${perRow}`);
    const first = wrapped.nodes.find((node) => node.id === "f0");

    expect(last?.rect.x).toBe(first?.rect.x);
    expect(last?.rect.y).toBe((first?.rect.y ?? 0) + height + rowGap);
    expect(wrapped.bounds.height).toBe(full.bounds.height + height + rowGap);
  });

  it("routes every edge orthogonally from the border of one item to the border of the other", () => {
    expect(layout.edges).toHaveLength(edges.length);
    for (const edge of layout.edges) {
      const points = corners(edge.path);
      const first = points[0];
      const last = points.at(-1);
      expect(
        first && isOnBorder(first, rectOf(edge.from)),
        `${edge.id} starts on ${edge.from}`,
      ).toBe(true);
      expect(last && isOnBorder(last, rectOf(edge.to)), `${edge.id} ends on ${edge.to}`).toBe(true);
      for (const segment of segments(points)) expect(isAxisAligned(segment), edge.id).toBe(true);
    }
  });

  it("never routes an edge through an item, nor through a card it does not connect", () => {
    const itemRects = [...items].map((id) => ({ id, rect: rectOf(id) }));
    const crossings = layout.edges.flatMap((edge) => {
      const own = new Set([cardOf(edge.from), cardOf(edge.to)]);
      const obstacles = [...itemRects, ...cardNodes.filter((card) => !own.has(card.id))];
      return segments(corners(edge.path)).flatMap((segment) =>
        obstacles
          .filter(({ rect }) => crosses(segment, rect))
          .map(({ id }) => `${edge.id} × ${id}`),
      );
    });
    expect(crossings).toEqual([]);
  });

  it("ends every edge in a run that holds its corner, the arrowhead and a stretch of line", () => {
    // A card of flows only ends in a slot row, where edges arrive from the band below it.
    const flowsOnly = { id: "f", apps: [], flows: ["f/a", "f/b", "f/c"], sections: [] };
    const extra = [
      { id: "into", from: "s0/flow0", to: "f/c" },
      { id: "along", from: "f/a", to: "f/c" },
    ];
    const { edges: routed } = layoutCards({
      cards: [...cards, flowsOnly],
      edges: [...edges, ...extra],
      aspect: 16 / 10,
    });
    const short = routed.filter((edge) => {
      const [corner, end] = corners(edge.path).slice(-2);
      if (!corner || !end) return true;
      return Math.abs(end.x - corner.x) + Math.abs(end.y - corner.y) < 24;
    });
    expect(short.map((edge) => edge.id)).toEqual([]);
  });

  it("rejects an edge that does not end at an item", () => {
    const stray = [{ id: "x", from: "s0/flow0", to: "s0" }];
    expect(() => layoutCards({ cards, edges: stray, aspect: 1 })).toThrow(/"x"/);
  });
});

describe("packColumns", () => {
  it("puts each box into the shortest column, the leftmost on a tie, in the order given", () => {
    const { placed, columns } = packColumns([300, 100, 100, 100], {
      height: (h) => h,
      width: 100,
      gap: 0,
      aspect: 2 / 3,
    });
    expect(columns).toBe(2);
    expect(placed.map(({ column, y }) => [column, y])).toEqual([
      [0, 0],
      [1, 0],
      [1, 100],
      [1, 200],
    ]);
  });
});
