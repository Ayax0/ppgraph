import { describe, expect, it } from "vitest";

import type { Instance, Stack } from "@/lib/graph";

import {
  sampleGraph,
  SAMPLE_IDS,
  makeGraph,
  flow,
  edge,
  list,
} from "@/lib/graph/__tests__/fixtures";
import { buildOverview, instanceId, buildModel } from "@/lib/graph";

import type { SceneOptions } from "../overview/scene";

import { overviewHighlight, overviewScene, stacksHolding, cardId } from "../overview/scene";
import { NO_FILTER } from "../shared";

const model = buildModel(sampleGraph());
const overview = buildOverview(model);

function sceneOf(options: Partial<SceneOptions> = {}) {
  return overviewScene(overview, {
    scope: null,
    filter: NO_FILTER,
    expanded: new Set(),
    ...options,
  });
}

function sampleStack(): Stack<Instance> {
  for (const card of overview.cards)
    for (const entry of card.flows) if (entry.kind === "stack") return entry;
  throw new Error("The sample has a stack of alike flows.");
}

const stack = sampleStack();
const prInPr = instanceId(SAMPLE_IDS.purchaseRequests, "Purchase Requests");

describe("overviewScene: stacks", () => {
  it("folds alike flows into one item and moves their edges onto it", () => {
    const scene = sceneOf();
    const triggers = scene.edges.find((e) => e.from === prInPr && e.to === stack.id);

    expect(scene.items.get(stack.id)?.kind).toBe("stack");
    expect(stack.members.every((member) => scene.drawnAs.get(member.id) === stack.id)).toBe(true);
    expect(stack.members.some((member) => scene.items.has(member.id))).toBe(false);
    expect(triggers?.count).toBe(stack.members.length);
  });

  it("draws an expanded stack as its members", () => {
    const scene = sceneOf({ expanded: new Set([stack.id]) });

    expect(scene.items.has(stack.id)).toBe(false);
    expect(stack.members.every((member) => scene.drawnAs.get(member.id) === member.id)).toBe(true);
  });

  it("opens the stack that holds the selected flow", () => {
    const [member] = stack.members;
    expect(stacksHolding(overview, member?.node.id ?? null)).toEqual([stack.id]);
    expect(stacksHolding(overview, SAMPLE_IDS.purchaseRequests)).toEqual([]);
  });
});

describe("overviewScene: filter", () => {
  it("leaves out hidden types and every edge to them", () => {
    const scene = sceneOf({ filter: { ...NO_FILTER, hiddenTypes: new Set(["flow"]) } });
    const types = [...scene.items.values()].map((item) =>
      item.kind === "stack" ? "flow" : item.instance.node.type,
    );

    expect(types).not.toContain("flow");
    expect(scene.edges.every((e) => scene.items.has(e.from) && scene.items.has(e.to))).toBe(true);
  });

  it("hides disabled flows only when asked to", () => {
    const disabled = [...model.nodes.values()].find((node) => node.state === "disabled");
    const drawn = (showDisabled: boolean) =>
      [...sceneOf({ filter: { ...NO_FILTER, showDisabled } }).items.values()].some(
        (item) => item.kind === "instance" && item.instance.node.id === disabled?.id,
      );

    expect(disabled).toBeDefined();
    expect(drawn(true)).toBe(true);
    expect(drawn(false)).toBe(false);
  });

  it("drops the edges of a hidden group", () => {
    const scene = sceneOf({ filter: { ...NO_FILTER, hiddenGroups: new Set(["writes"]) } });
    const kinds = scene.edges.flatMap((e) => e.kinds);

    expect(kinds).toContain("triggers");
    expect(kinds).not.toContain("creates");
    expect(kinds).not.toContain("updates");
    expect(kinds).not.toContain("deletes");
  });

  it("frames lists by site, or draws sites as chips with contains edges", () => {
    const grouped = sceneOf();
    const flat = sceneOf({ filter: { ...NO_FILTER, groupBySite: false } });
    const card = cardId("Purchase Requests");

    expect(grouped.edges.some((e) => e.kinds.includes("contains"))).toBe(false);
    expect(grouped.frames.has(`${card}|sharepoint`)).toBe(false);
    expect(flat.edges.some((e) => e.kinds.includes("contains"))).toBe(true);
    expect(flat.frames.get(`${card}|sharepoint`)).toMatchObject({ section: "sharepoint" });
  });

  it("draws only the scoped solution's card", () => {
    const scene = sceneOf({ scope: "Customer Portal" });
    expect(scene.cards.map((card) => card.id)).toEqual([cardId("Customer Portal")]);
  });
});

describe("overviewHighlight", () => {
  it("selects every drawing of a shared list and outlines its neighbours", () => {
    const scene = sceneOf();
    const highlight = overviewHighlight(
      model,
      overview,
      scene,
      SAMPLE_IDS.notifications,
      NO_FILTER,
    );
    const publish = instanceId(SAMPLE_IDS.publishNotification, "Customer Portal");

    expect(highlight.selected.size).toBe(overview.byNode.get(SAMPLE_IDS.notifications)?.length);
    expect(highlight.related.has(publish)).toBe(true);
    expect([...highlight.related].some((id) => highlight.selected.has(id))).toBe(false);
  });

  it("outlines the stack when a neighbour is folded into it", () => {
    const scene = sceneOf();
    const highlight = overviewHighlight(
      model,
      overview,
      scene,
      SAMPLE_IDS.purchaseRequests,
      NO_FILTER,
    );

    expect(highlight.related.has(stack.id)).toBe(true);
  });

  it("follows only the relations the filter shows", () => {
    const small = buildModel(
      makeGraph(
        [list("L"), flow("started"), flow("reader")],
        [edge("L", "triggers", "started"), edge("reader", "reads", "L")],
      ),
    );
    const smallOverview = buildOverview(small);
    const filter = { ...NO_FILTER, hiddenGroups: new Set(["triggers"] as const) };
    const scene = overviewScene(smallOverview, { scope: null, filter, expanded: new Set() });
    const { related } = overviewHighlight(small, smallOverview, scene, "L", filter);

    expect(related.has(instanceId("reader", "A"))).toBe(true);
    expect(related.has(instanceId("started", "A"))).toBe(false);
  });
});
