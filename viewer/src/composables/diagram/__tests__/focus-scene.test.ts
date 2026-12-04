import type { Graph } from "@shared/types";

import { describe, expect, it } from "vitest";

import {
  sampleGraph,
  SAMPLE_IDS,
  makeGraph,
  flow,
  edge,
  list,
} from "@/lib/graph/__tests__/fixtures";
import { neighbourhood, buildModel } from "@/lib/graph";

import { focusScene, sectionId, groupId } from "../focus/scene";
import { NO_FILTER } from "../shared";

function sceneOf(graph: Graph, id: string, collapsed: string[] = [], filter = NO_FILTER) {
  const model = buildModel(graph);
  const hood = neighbourhood(model, id);
  if (!hood) throw new Error(`No node ${id}.`);
  return focusScene(model, hood, { filter, collapsed: new Set(collapsed), heightOf: () => 44 });
}

const sample = sampleGraph();

describe("focusScene", () => {
  it("puts the writers left, one card per solution, the rest right, and the site around", () => {
    const scene = sceneOf(sample, SAMPLE_IDS.notifications);
    const writers = scene.left.find((section) => section.id === sectionId("writers"));

    expect(scene.frame?.type).toBe("site");
    expect(writers?.items.every((item) => "rows" in item)).toBe(true);
    expect(scene.roles.get(sectionId("writers"))?.solutions).toBe(writers?.items.length);
    expect(scene.right.map((section) => section.id)).toContain(sectionId("triggered"));
  });

  it("merges a folded card's edges into one that counts its members", () => {
    const id = groupId("writers", "HR Onboarding");
    const open = sceneOf(sample, SAMPLE_IDS.notifications);
    const folded = sceneOf(sample, SAMPLE_IDS.notifications, [id]);
    const members = open.groups.get(id)?.members.length ?? 0;
    const merged = folded.edges.filter((e) => e.from === id);

    expect(members).toBeGreaterThan(1);
    expect(merged).toHaveLength(1);
    expect(merged[0]?.count).toBe(members);
  });

  it("draws a neighbour's two writes of one style as one edge", () => {
    const graph = makeGraph(
      [list("L"), flow("F")],
      [edge("F", "creates", "L"), edge("F", "updates", "L")],
    );
    const scene = sceneOf(graph, "L");

    expect(scene.edges).toMatchObject([{ from: "F", to: "L", style: "write", count: 1 }]);
  });

  it("drops a role the filter empties", () => {
    const filter = { ...NO_FILTER, hiddenTypes: new Set(["flow"] as const) };
    const scene = sceneOf(sample, SAMPLE_IDS.notifications, [], filter);

    expect(scene.left).toEqual([]);
    expect(scene.edges.every((e) => !e.from.startsWith("flow:") && !e.to.startsWith("flow:"))).toBe(
      true,
    );
  });
});
