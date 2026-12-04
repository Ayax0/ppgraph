import { describe, expect, it } from "vitest";

import type { FocusLayout, FocusInput } from "..";
import type { Rect } from "../../geometry";

import { polyline } from "../../route/__tests__/polyline";
import { layoutFocus, GROUP_BOX } from "..";

function rectOf(layout: FocusLayout, id: string): Rect {
  const node = layout.nodes.find((candidate) => candidate.id === id);
  if (!node) throw new Error(`${id} is not placed`);
  const parent = node.parent ? rectOf(layout, node.parent) : undefined;
  return { ...node.rect, x: node.rect.x + (parent?.x ?? 0), y: node.rect.y + (parent?.y ?? 0) };
}

const overlaps = (a: Rect, b: Rect): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** The dependencies mockup: writers by solution on the left, role buckets on the right. */
const neighbourhood = (expanded = true): FocusInput => ({
  centre: { id: "list" },
  frame: "site",
  left: [
    {
      id: "writers",
      items: [
        { id: "hr", rows: ["welcome", "reminder"], expanded },
        { id: "contracts", rows: ["renewal"], expanded },
        { id: "portal", rows: ["feedback", "cleanup"], expanded },
      ],
    },
  ],
  right: [
    { id: "started", items: [{ id: "publish" }] },
    { id: "binds", items: [{ id: "app", height: 32 }] },
    { id: "empty", items: [] },
  ],
  edges: [
    { id: "w1", from: "welcome", to: "list", key: "write" },
    { id: "w2", from: "reminder", to: "list", key: "write" },
    { id: "w3", from: "renewal", to: "list", key: "write" },
    { id: "w4", from: "feedback", to: "list", key: "write" },
    { id: "d1", from: "cleanup", to: "list", key: "delete" },
    { id: "t1", from: "list", to: "publish", key: "trigger" },
    { id: "w5", from: "publish", to: "list", key: "write" },
    { id: "b1", from: "app", to: "list", key: "bind" },
  ],
});

describe("layoutFocus", () => {
  it("puts the centre between the sides, nothing overlapping", () => {
    const layout = layoutFocus(neighbourhood());
    const centre = rectOf(layout, "list");
    for (const id of ["hr", "contracts", "portal"])
      expect(rectOf(layout, id).x + rectOf(layout, id).width).toBeLessThan(centre.x);
    for (const id of ["publish", "app"])
      expect(rectOf(layout, id).x).toBeGreaterThan(centre.x + centre.width);

    const boxes = layout.nodes
      .filter((node) => !node.parent && node.id !== "site")
      .map((node) => node.rect);
    for (const [i, a] of boxes.entries()) {
      for (const b of boxes.slice(i + 1)) expect(overlaps(a, b)).toBe(false);
    }
  });

  it("captions each section above its items and skips empty ones", () => {
    const layout = layoutFocus(neighbourhood());
    expect(layout.captions.map((caption) => caption.id)).toEqual(["writers", "started", "binds"]);
    const caption = layout.captions.find((candidate) => candidate.id === "started");
    const publish = rectOf(layout, "publish");
    expect(caption?.rect.x).toBe(publish.x);
    expect((caption?.rect.y ?? 0) + (caption?.rect.height ?? 0)).toBeLessThan(publish.y);
  });

  it("bundles the writers into the centre on one trunk with their total count", () => {
    const layout = layoutFocus(neighbourhood());
    const writes = layout.bundles.find((bundle) => bundle.edges.includes("w1"));
    expect(writes?.edges).toEqual(["w1", "w2", "w3", "w4"]);
    expect(writes?.count).toBe(4);

    const centre = rectOf(layout, "list");
    expect(writes?.labelAt.x).toBeLessThan(centre.x);
    const ends = layout.edges
      .filter((edge) => writes?.edges.includes(edge.id))
      .map((edge) => polyline(edge.path).at(-1));
    for (const end of ends) expect(end).toEqual({ x: centre.x, y: writes?.labelAt.y });
  });

  it("routes edges from the right side back into the centre's right side", () => {
    const layout = layoutFocus(neighbourhood());
    const centre = rectOf(layout, "list");
    for (const id of ["w5", "b1"]) {
      const edge = layout.edges.find((candidate) => candidate.id === id);
      const points = polyline(edge?.path ?? "");
      expect(points[0]?.x).toBe(rectOf(layout, edge?.from ?? "").x);
      expect(points.at(-1)?.x).toBe(centre.x + centre.width);
    }
  });

  it("collapses a group to its header and ends its rows' edges there", () => {
    const layout = layoutFocus(neighbourhood(false));
    const hr = rectOf(layout, "hr");
    expect(hr.height).toBe(GROUP_BOX.header);
    expect(layout.nodes.some((node) => node.parent === "hr")).toBe(false);
    const [w1] = layout.edges;
    expect(w1?.from).toBe("hr");
    expect(polyline(w1?.path ?? "")[0]).toEqual({ x: hr.x + hr.width, y: hr.y + hr.height / 2 });
  });

  it("frames the centre, listed before it so it is drawn underneath", () => {
    const layout = layoutFocus(neighbourhood());
    const ids = layout.nodes.map((node) => node.id);
    expect(ids.indexOf("site")).toBeLessThan(ids.indexOf("list"));
    const frame = rectOf(layout, "site");
    const centre = rectOf(layout, "list");
    expect(frame.x).toBeLessThan(centre.x);
    expect(frame.y).toBeLessThan(centre.y);
    expect(frame.x + frame.width).toBeGreaterThan(centre.x + centre.width);
    expect(frame.y + frame.height).toBeGreaterThan(centre.y + centre.height);
  });
});
