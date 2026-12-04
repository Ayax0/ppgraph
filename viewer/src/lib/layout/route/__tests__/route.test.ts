import { describe, expect, it } from "vitest";

import type { RouteAnchor, RouteInput, EdgeInput } from "..";

import { crossings, polyline, segments, cutsRect } from "./polyline";
import { routeEdges } from "..";

const WIDTH = 120;
const PITCH = 200;
const columns = [0, 1, 2, 3].map((i) => ({ x: i * PITCH, width: WIDTH }));

const node = (id: string, column: number, y: number, height = 40): RouteAnchor => ({
  id,
  column,
  rect: { x: column * PITCH, y, width: WIDTH, height },
});

const route = (anchors: RouteAnchor[], edges: EdgeInput[]) =>
  routeEdges({ columns, anchors, edges });

function ends(path: string) {
  const points = polyline(path);
  return { first: points[0], last: points.at(-1) };
}

function verticalXs(path: string): number[] {
  return segments(path)
    .filter((s) => s.from.x === s.to.x && Math.abs(s.from.y - s.to.y) > 1)
    .map((s) => s.from.x);
}

describe("routeEdges", () => {
  it("leaves a forward edge on the source's right side and enters the target's left side", () => {
    const { edges } = route(
      [node("a", 0, 0), node("b", 1, 100)],
      [{ id: "e", from: "a", to: "b" }],
    );
    const { first, last } = ends(edges[0]?.path ?? "");
    expect(first).toEqual({ x: WIDTH, y: 20 });
    expect(last).toEqual({ x: PITCH, y: 120 });
  });

  it("routes an edge into the column before from the source's left side to the target's right side", () => {
    const { edges } = route(
      [node("a", 1, 0), node("b", 0, 100)],
      [{ id: "e", from: "a", to: "b" }],
    );
    const { first, last } = ends(edges[0]?.path ?? "");
    expect(first?.x).toBe(PITCH);
    expect(last?.x).toBe(WIDTH);
  });

  it("detours edges that skip columns around every node in between", () => {
    const anchors = [
      node("a", 0, 100),
      node("wall", 1, 40, 180),
      node("low", 2, 260),
      node("b", 3, 100),
    ];
    const { edges } = route(anchors, [
      { id: "forward", from: "a", to: "b" },
      { id: "back", from: "b", to: "a" },
      { id: "skip", from: "a", to: "low" },
    ]);
    for (const edge of edges) {
      for (const segment of segments(edge.path)) {
        for (const anchor of anchors) expect(cutsRect(segment, anchor.rect)).toBe(false);
      }
    }
    const back = ends(edges[1]?.path ?? "");
    expect(back.first?.x).toBe(3 * PITCH);
    expect(back.last?.x).toBe(WIDTH);
  });

  it("bundles edges of one key into one port and sums their counts", () => {
    const { edges, bundles } = route(
      [node("s1", 0, 0), node("s2", 0, 60), node("s3", 0, 120), node("t", 1, 60)],
      [
        { id: "w1", from: "s1", to: "t", key: "write", count: 2 },
        { id: "w2", from: "s2", to: "t", key: "write" },
        { id: "d", from: "s3", to: "t", key: "delete" },
      ],
    );
    expect(bundles).toHaveLength(1);
    const [bundle] = bundles;
    expect(bundle?.edges).toEqual(["w1", "w2"]);
    expect(bundle?.count).toBe(3);

    const [w1, w2, d] = edges.map((edge) => ends(edge.path).last);
    expect(w1).toEqual(w2);
    expect(d?.y).not.toBe(w1?.y);
    expect(bundle?.labelAt.y).toBe(w1?.y);
    expect(bundle?.labelAt.x).toBeGreaterThan(WIDTH);
    expect(bundle?.labelAt.x).toBeLessThan(PITCH);
  });

  it("labels an aggregated edge on the part of its trunk no other edge shares", () => {
    const { edges } = route(
      [node("a", 0, 0), node("near", 1, 150), node("far", 1, 300)],
      [
        { id: "far", from: "a", to: "far", count: 8 },
        { id: "near", from: "a", to: "near" },
      ],
    );
    const [far, near] = edges;
    expect(far?.count).toBe(8);
    expect(near?.count).toBeUndefined();
    expect(far?.labelAt?.x).toBe(verticalXs(far?.path ?? "")[0]);
    expect(far?.labelAt?.y).toBeGreaterThan(170);
    expect(far?.labelAt?.y).toBeLessThan(320);
  });

  it("labels an aggregated edge on its trunk when another edge covers all of it", () => {
    // A stack writing two lists: the nearer one's trunk lies inside the farther one's.
    const { edges } = route(
      [node("stack", 0, 0), node("near", 1, 150), node("far", 1, 300)],
      [
        { id: "near", from: "stack", to: "near", count: 8 },
        { id: "far", from: "stack", to: "far", count: 8 },
      ],
    );
    const [near] = edges;
    expect(near?.labelAt?.x).toBe(verticalXs(near?.path ?? "")[0]);
    expect(near?.labelAt?.y).toBeGreaterThan(20);
    expect(near?.labelAt?.y).toBeLessThan(170);
  });

  it("gives overlapping edges in one gutter their own trunks, without crossing them", () => {
    // The centre starts a flow that writes back into it: two edges running opposite ways.
    const { edges } = route(
      [node("centre", 1, 100), node("flow", 2, 40), node("app", 2, 200)],
      [
        { id: "starts", from: "centre", to: "flow", key: "trigger" },
        { id: "writes", from: "flow", to: "centre", key: "write" },
        { id: "binds", from: "app", to: "centre", key: "bind" },
      ],
    );
    const paths = edges.map((edge) => edge.path);
    const [starts, writes] = paths.map(verticalXs);
    expect(starts?.[0]).not.toBe(writes?.[0]);
    expect(crossings(paths)).toBe(0);
  });

  it("returns the same routes for the same input", () => {
    const input: RouteInput = {
      columns,
      anchors: [node("a", 0, 0), node("b", 1, 80), node("c", 2, 0), node("d", 0, 200)],
      edges: [
        { id: "1", from: "a", to: "b" },
        { id: "2", from: "b", to: "c" },
        { id: "3", from: "c", to: "d" },
        { id: "4", from: "d", to: "b", count: 3 },
      ],
    };
    expect(routeEdges(input)).toEqual(routeEdges(structuredClone(input)));
  });
});
