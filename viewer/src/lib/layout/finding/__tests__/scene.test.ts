import { describe, expect, it } from "vitest";

import type { Finding } from "@/lib/graph";

import {
  sampleGraph,
  SAMPLE_IDS,
  makeGraph,
  edge,
  flow,
  list,
} from "@/lib/graph/__tests__/fixtures";
import { buildModel } from "@/lib/graph";

import { findingScene, layoutScene, SIDE_LIMIT, DIAGRAM } from "..";

function sampleFinding(kind: Finding["kind"]) {
  const model = buildModel(sampleGraph());
  const finding = model.findings.find((item) => item.kind === kind);
  if (!finding) throw new Error(`The sample has no ${kind}`);
  return { model, finding };
}

describe("findingScene", () => {
  it("draws a self-trigger's source once, on the left, and its write back as a loop", () => {
    const { model, finding } = sampleFinding("unguardedSelfTrigger");
    const scene = findingScene(model, finding);

    expect(scene.centre).toBe(SAMPLE_IDS.recalculateScores);
    expect(scene.left[0]).toBe(SAMPLE_IDS.findings);
    expect(scene.right).not.toContain(SAMPLE_IDS.findings);
    expect(scene.edges.find((e) => e.to === SAMPLE_IDS.findings)).toMatchObject({
      kinds: ["updates"],
      actions: ["Update item - score"],
      loop: true,
      involved: true,
    });
    expect(scene.edges.find((e) => e.from === SAMPLE_IDS.findings)).toMatchObject({
      kinds: ["triggers"],
      loop: false,
      involved: true,
    });
  });

  it("keeps a flow a list starts on the right, its write back running against the flow", () => {
    const graph = makeGraph(
      [list("l"), flow("f"), flow("w")],
      [edge("l", "triggers", "f"), edge("f", "updates", "l"), edge("w", "creates", "l")],
    );
    const scene = findingScene(buildModel(graph), {
      id: "x",
      kind: "sharedSource",
      severity: "info",
      nodes: ["l"],
      solution: null,
    });

    expect(scene).toMatchObject({ left: ["w"], right: ["f"], hidden: 0 });
    expect(scene.edges.every((e) => !e.loop)).toBe(true);
  });

  it("shows at most a few neighbours a side, the ones the finding names first", () => {
    const writers = ["a", "b", "c", "d", "e", "f"].map((id) => flow(id));
    const graph = makeGraph(
      [list("l"), ...writers],
      writers.map((writer) => edge(writer.id, "creates", "l")),
    );
    const scene = findingScene(buildModel(graph), {
      id: "x",
      kind: "unresolvedList",
      severity: "warning",
      nodes: ["l", "f"],
      solution: "A",
    });

    expect(scene.left).toHaveLength(SIDE_LIMIT);
    expect(scene.left[0]).toBe("f");
    expect(scene.hidden).toBe(writers.length - SIDE_LIMIT);
  });
});

describe("layoutScene", () => {
  it("runs the loop and its label beneath the nodes and labels a lone edge mid-gutter", () => {
    const { model, finding } = sampleFinding("unguardedSelfTrigger");
    const scene = findingScene(model, finding);
    const layout = layoutScene(scene);
    const nodesBottom = Math.max(...layout.nodes.map(({ rect }) => rect.y + rect.height));

    const loop = layout.edges.find((e) => e.to === SAMPLE_IDS.findings);
    expect(loop?.labelAt?.y).toBeGreaterThan(nodesBottom);
    expect(layout.below).toBeGreaterThan(DIAGRAM.loop.drop);

    const trigger = layout.edges.find((e) => e.from === SAMPLE_IDS.findings);
    expect(trigger?.labelAt).toEqual({
      x: DIAGRAM.node.width + DIAGRAM.gutter / 2,
      y: DIAGRAM.node.height / 2,
    });
  });

  it("leaves edges that share a gutter without a label", () => {
    const graph = makeGraph(
      [list("l"), flow("a"), flow("b")],
      [edge("a", "creates", "l"), edge("b", "updates", "l")],
    );
    const model = buildModel(graph);
    const layout = layoutScene(
      findingScene(model, {
        id: "x",
        kind: "sharedSource",
        severity: "info",
        nodes: ["l"],
        solution: null,
      }),
    );

    expect(layout.edges.map((e) => e.labelAt)).toEqual([undefined, undefined]);
  });
});
