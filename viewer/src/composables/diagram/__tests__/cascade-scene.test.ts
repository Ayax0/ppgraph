import { describe, expect, it } from "vitest";

import { sampleGraph, SAMPLE_IDS } from "@/lib/graph/__tests__/fixtures";
import { layoutCascade, CASCADE } from "@/lib/layout/flow";
import { buildModel, cascade } from "@/lib/graph";
import { translate } from "@/composables/useT";

import { cascadeScene, resolveItem, stackOf } from "../cascade/scene";
import { stageColumns } from "../cascade/stages";
import { NO_FILTER } from "../shared";

const model = buildModel(sampleGraph());
const result = cascade(model, SAMPLE_IDS.purchaseRequests, "update");
const [stack] = result.stacks;
const source = result.nodes[0]?.id ?? "";

function sceneOf(expanded: string[] = [], filter = NO_FILTER) {
  return cascadeScene(result, model, { filter, expanded: new Set(expanded) });
}

describe("cascadeScene", () => {
  it("shows a folded stack's first rows and merges the edges of the rest into one", () => {
    const scene = sceneOf();
    const members = stack?.members ?? [];
    const toStack = scene.edges.filter((e) => e.from === source && e.to === stack?.id);

    expect(scene.rows.get(stack?.id ?? "")).toEqual(members.slice(0, CASCADE.stack.preview));
    expect(toStack).toHaveLength(1);
    expect(toStack[0]?.count).toBe(members.length - CASCADE.stack.preview);
  });

  it("draws every member's own edge once the stack is open", () => {
    const scene = sceneOf([stack?.id ?? ""]);
    const ends = scene.edges.flatMap((e) => [e.from, e.to]);

    expect(scene.rows.get(stack?.id ?? "")).toEqual(stack?.members);
    expect(ends).not.toContain(stack?.id);
  });

  it("draws a flow that creates and updates a list as one write", () => {
    const scene = sceneOf([stack?.id ?? ""]);
    const [member] = stack?.members ?? [];
    const writes = scene.edges.filter((e) => e.from === member && e.style === "write");

    expect(writes.length).toBeGreaterThan(0);
    expect(writes.every((e) => e.count === 1)).toBe(true);
  });

  it("leaves out what the filter hides, but never the changed node", () => {
    const scene = sceneOf([], { ...NO_FILTER, hiddenTypes: new Set(["flow", "list"]) });

    expect(scene.stages.flat().map((item) => item.id)).toEqual([source]);
    expect(scene.edges).toEqual([]);
  });
});

describe("resolveItem", () => {
  it("takes an item id as it is and a node id as its first drawing", () => {
    const [, first] = result.nodes;

    expect(resolveItem(result, first?.id ?? null)).toBe(first?.id);
    expect(resolveItem(result, SAMPLE_IDS.purchaseRequests)).toBe(source);
    expect(resolveItem(result, "flow:nowhere")).toBeNull();
  });

  it("names the stack a selected member sits in", () => {
    const [member] = stack?.members ?? [];
    expect(stackOf(result, member ?? null)).toBe(stack?.id);
    expect(stackOf(result, source)).toBeNull();
  });
});

describe("stageColumns", () => {
  it("counts the flows a stage starts, a stack's every member, skipped ones not", () => {
    const scene = sceneOf();
    const layout = layoutCascade({ stages: scene.stages, edges: scene.edges });
    const t = (key: Parameters<typeof translate>[1], params?: Parameters<typeof translate>[2]) =>
      translate("de", key, params);
    const [changed, first] = stageColumns(result, scene, layout.columns, t);

    expect(changed?.label).toBe("Geändert");
    expect(first?.label).toBe(`Stufe 1 · ${result.summary.direct} Flows`);
    expect(first?.isStage).toBe(true);
  });
});
