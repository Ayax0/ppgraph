import { describe, expect, it } from "vitest";

import type { PlacedNode } from "../types";

import { absoluteRects } from "../rects";

const node = (id: string, x: number, y: number, parent?: string): PlacedNode => ({
  id,
  rect: { x, y, width: 100, height: 50 },
  parent,
});

describe("absoluteRects", () => {
  it("adds every parent's position, whatever the order of the nodes", () => {
    const rects = absoluteRects([
      node("leaf", 5, 6, "child"),
      node("child", 10, 20, "root"),
      node("root", 100, 200),
    ]);
    expect(rects.get("leaf")).toEqual({ x: 115, y: 226, width: 100, height: 50 });
    expect(rects.get("child")).toEqual({ x: 110, y: 220, width: 100, height: 50 });
  });
});
