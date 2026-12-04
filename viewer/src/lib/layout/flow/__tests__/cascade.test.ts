import { describe, expect, it } from "vitest";

import type { CascadeLayout, CascadeInput } from "..";
import type { Rect } from "../../geometry";

import { crossings, polyline } from "../../route/__tests__/polyline";
import { layoutCascade, GROUP_BOX, CASCADE } from "..";

function rectOf(layout: CascadeLayout, id: string): Rect {
  const node = layout.nodes.find((candidate) => candidate.id === id);
  if (!node) throw new Error(`${id} is not placed`);
  const parent = node.parent ? rectOf(layout, node.parent) : undefined;
  return { ...node.rect, x: node.rect.x + (parent?.x ?? 0), y: node.rect.y + (parent?.y ?? 0) };
}

const overlaps = (a: Rect, b: Rect): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

const contains = (outer: Rect, inner: Rect): boolean =>
  inner.x >= outer.x &&
  inner.y >= outer.y &&
  inner.x + inner.width <= outer.x + outer.width &&
  inner.y + inner.height <= outer.y + outer.height;

const stack = (expanded: boolean) => ({
  id: "stack",
  rows: ["r1", "r2", "r3", "r4", "r5", "r6", "r7", "r8"],
  expanded,
});

/** The impact mockup's chain: a list, its flows (one stack of eight), the lists they write. */
const chainWith = (expanded: boolean): CascadeInput => ({
  stages: [
    [{ id: "list" }],
    [stack(expanded), { id: "pdf" }, { id: "mail" }, { id: "deleted" }],
    [{ id: "tasks" }],
    [{ id: "outcome" }, { id: "notify" }],
    [{ id: "audit" }],
  ],
  ghosts: [{ id: "list-again" }],
  edges: [
    { id: "t1", from: "list", to: "stack", key: "trigger", count: 8 },
    { id: "t2", from: "list", to: "r3", key: "trigger" },
    { id: "t3", from: "list", to: "pdf", key: "trigger" },
    { id: "t4", from: "list", to: "mail", key: "trigger" },
    { id: "w1", from: "stack", to: "tasks", key: "write", count: 8 },
    { id: "w2", from: "pdf", to: "list-again", key: "write" },
    { id: "w3", from: "mail", to: "list-again", key: "write" },
    { id: "t5", from: "tasks", to: "outcome", key: "trigger" },
    { id: "t6", from: "tasks", to: "notify", key: "trigger" },
    { id: "w4", from: "outcome", to: "audit", key: "write" },
  ],
});

const chain = chainWith(true);

describe("layoutCascade", () => {
  it("keeps items apart and rows inside their stack", () => {
    const layout = layoutCascade(chain);
    const boxes = layout.nodes.filter((node) => !node.parent).map((node) => node.rect);
    for (const [i, a] of boxes.entries()) {
      for (const b of boxes.slice(i + 1)) expect(overlaps(a, b)).toBe(false);
    }
    for (const row of layout.nodes.filter((node) => node.parent === "stack"))
      expect(contains(rectOf(layout, "stack"), rectOf(layout, row.id))).toBe(true);
  });

  it("orders a column by the barycentre of its predecessors, so its edges do not cross", () => {
    const layout = layoutCascade({
      stages: [
        [{ id: "a" }, { id: "b" }, { id: "c" }],
        [{ id: "z" }, { id: "y" }, { id: "x" }],
      ],
      edges: [
        { id: "1", from: "a", to: "x" },
        { id: "2", from: "b", to: "y" },
        { id: "3", from: "c", to: "z" },
      ],
    });
    const [x, y, z] = ["x", "y", "z"].map((id) => rectOf(layout, id).y);
    expect(x).toBeLessThan(y ?? 0);
    expect(y).toBeLessThan(z ?? 0);
    expect(crossings(layout.edges.map((edge) => edge.path))).toBe(0);
  });

  it.each([
    { expanded: false, rows: CASCADE.stack.preview },
    { expanded: true, rows: 8 },
  ])("sizes a stack by its shown rows (expanded: $expanded)", ({ expanded, rows }) => {
    const layout = layoutCascade(chainWith(expanded));
    const { header, padding, row } = GROUP_BOX;
    expect(rectOf(layout, "stack").height).toBe(header + 2 * padding + rows * row);
    expect(layout.nodes.filter((node) => node.parent === "stack")).toHaveLength(rows);
  });

  it("ends an edge to a hidden row at its stack's header", () => {
    const layout = layoutCascade({
      stages: [[{ id: "list" }], [stack(false)]],
      edges: [{ id: "e", from: "list", to: "r8" }],
    });
    const [edge] = layout.edges;
    const header = rectOf(layout, "stack");
    expect(edge?.to).toBe("stack");
    expect(polyline(edge?.path ?? "").at(-1)?.y).toBe(header.y + GROUP_BOX.header / 2);
  });

  it("puts a ghost in the column after its last writer, opening one if needed", () => {
    const layout = layoutCascade({
      stages: [[{ id: "list" }], [{ id: "flow" }]],
      ghosts: [{ id: "again" }],
      edges: [
        { id: "1", from: "list", to: "flow" },
        { id: "2", from: "flow", to: "again" },
      ],
    });
    expect(layout.columns).toHaveLength(3);
    expect(rectOf(layout, "again").x).toBe(layout.columns[2]?.x);
  });

  it("starts every edge on its source's right side and ends it on the target's left side", () => {
    const layout = layoutCascade(chain);
    for (const edge of layout.edges) {
      const points = polyline(edge.path);
      const source = rectOf(layout, edge.from);
      const target = rectOf(layout, edge.to);
      expect(points[0]?.x).toBe(source.x + source.width);
      expect(points.at(-1)?.x).toBe(target.x);
    }
  });

  it("returns columns that hold their items, with titles at their left edge", () => {
    const layout = layoutCascade(chain);
    for (const [index, stage] of chain.stages.entries()) {
      const column = layout.columns[index];
      expect(column?.titleAt.x).toBe(column?.x);
      for (const item of stage) {
        const rect = rectOf(layout, item.id);
        expect(rect.x).toBe(column?.x);
        expect(rect.width).toBeLessThanOrEqual(column?.width ?? 0);
        expect(rect.y).toBeGreaterThan(column?.titleAt.y ?? 0);
      }
    }
  });

  it("lays out the same input the same way", () => {
    expect(layoutCascade(chain)).toEqual(layoutCascade(structuredClone(chain)));
  });
});
