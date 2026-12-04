import { describe, expect, it } from "vitest";

import type { Point, Rect } from "../../geometry";
import type { TileLink } from "..";

import {
  syntheticLinks,
  isAxisAligned,
  isOnBorder,
  segments,
  overlaps,
  corners,
  crosses,
} from "./fixtures";
import { layoutTiles, OVERVIEW } from "..";

const tiles = Array.from({ length: 30 }, (_, i) => `t${i}`);
const links = syntheticLinks(30, 60);
const layout = layoutTiles({ tiles, links, aspect: 16 / 10 });
const rects = new Map(layout.nodes.map((node) => [node.id, node.rect]));

function rectOf(id: string): Rect {
  const rect = rects.get(id);
  if (!rect) throw new Error(`no tile ${id}`);
  return rect;
}

/** Side by side: one gutter apart, in a row or in a column. */
function isAdjacent(a: Rect, b: Rect): boolean {
  const { tile, gap } = OVERVIEW.far;
  const dx = Math.abs(a.x - b.x);
  const dy = Math.abs(a.y - b.y);
  return (dx === tile.width + gap && dy === 0) || (dy === tile.height + gap && dx === 0);
}

const isInside = (p: Point, r: Rect): boolean =>
  p.x > r.x && p.x < r.x + r.width && p.y > r.y && p.y < r.y + r.height;

describe("layoutTiles", () => {
  it("places every tile once, without overlaps", () => {
    expect(layout.nodes.map((node) => node.id).sort()).toEqual([...tiles].sort());
    for (const [i, a] of layout.nodes.entries()) {
      for (const b of layout.nodes.slice(i + 1))
        expect(overlaps(a.rect, b.rect), `${a.id} / ${b.id}`).toBe(false);
    }
  });

  it("is deterministic", () => {
    expect(layoutTiles({ tiles, links, aspect: 16 / 10 })).toEqual(layout);
  });

  it("puts the two most strongly linked solutions side by side", () => {
    const strong: TileLink = { a: "t3", b: "t27", weight: 40 };
    const result = layoutTiles({ tiles, links: [...links, strong], aspect: 16 / 10 });
    const at = new Map(result.nodes.map((node) => [node.id, node.rect]));
    const [a, b] = [at.get("t3"), at.get("t27")];
    expect(a && b && isAdjacent(a, b)).toBe(true);
  });

  it("merges the links of a pair into one edge that counts them all", () => {
    const result = layoutTiles({
      tiles: ["a", "b", "c"],
      links: [
        { a: "a", b: "b", weight: 2 },
        { a: "b", b: "a", weight: 3 },
        { a: "a", b: "b", weight: 1 },
      ],
      aspect: 1,
    });
    expect(result.edges).toHaveLength(1);
    expect(result.edges[0]).toMatchObject({ from: "a", to: "b", count: 6 });
  });

  it("routes every edge orthogonally from one tile's border to the other's", () => {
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

  it("never routes an edge across a tile", () => {
    for (const edge of layout.edges) {
      for (const segment of segments(corners(edge.path))) {
        for (const node of layout.nodes) {
          expect(crosses(segment, node.rect), `${edge.id} crosses ${node.id}`).toBe(false);
        }
      }
    }
  });

  it("keeps parallel edges apart: no two edges share a stretch of line", () => {
    const runs = layout.edges.flatMap((edge) =>
      segments(corners(edge.path)).map((segment) => ({ edge: edge.id, segment })),
    );
    const shared = runs.flatMap((r, i) =>
      runs
        .slice(i + 1)
        .filter((s) => {
          if (s.edge === r.edge) return false;
          const [[a, b], [c, d]] = [r.segment, s.segment];
          const horizontal =
            Math.abs(a.y - b.y) < 0.5 && Math.abs(c.y - d.y) < 0.5 && Math.abs(a.y - c.y) < 0.5;
          const vertical =
            Math.abs(a.x - b.x) < 0.5 && Math.abs(c.x - d.x) < 0.5 && Math.abs(a.x - c.x) < 0.5;
          const [lo1, hi1] = horizontal
            ? [Math.min(a.x, b.x), Math.max(a.x, b.x)]
            : [Math.min(a.y, b.y), Math.max(a.y, b.y)];
          const [lo2, hi2] = horizontal
            ? [Math.min(c.x, d.x), Math.max(c.x, d.x)]
            : [Math.min(c.y, d.y), Math.max(c.y, d.y)];
          return (horizontal || vertical) && Math.min(hi1, hi2) - Math.max(lo1, lo2) > 1;
        })
        .map((s) => `${r.edge} / ${s.edge}`),
    );
    expect(shared).toEqual([]);
  });

  it("puts every count label on its edge, outside the tiles", () => {
    const isOn = (p: Point, [a, b]: [Point, Point]): boolean =>
      Math.abs(
        Math.hypot(p.x - a.x, p.y - a.y) +
          Math.hypot(p.x - b.x, p.y - b.y) -
          Math.hypot(b.x - a.x, b.y - a.y),
      ) < 0.5;
    for (const edge of layout.edges) {
      const label = edge.labelAt;
      expect(label, edge.id).toBeDefined();
      if (!label) continue;
      expect(
        segments(corners(edge.path)).some((segment) => isOn(label, segment)),
        edge.id,
      ).toBe(true);
      expect(
        layout.nodes.some((node) => isInside(label, node.rect)),
        edge.id,
      ).toBe(false);
    }
  });

  it("rejects a link to a solution without a tile", () => {
    expect(() =>
      layoutTiles({ tiles: ["a"], links: [{ a: "a", b: "z", weight: 1 }], aspect: 1 }),
    ).toThrow(/z/);
  });
});
