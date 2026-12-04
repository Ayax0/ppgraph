import { describe, expect, it } from "vitest";

import {
  relationSections,
  groupBySolution,
  neighbourhood,
  relationRows,
  buildModel,
  nodeFacts,
} from "@/lib/graph";

import { sampleGraph, SAMPLE_IDS, makeGraph, flow, edge, list } from "./fixtures";

const model = buildModel(sampleGraph());
const labels = (nodes: readonly { node: { label: string } }[] | undefined) =>
  nodes?.map((m) => m.node.label);

describe("neighbourhood", () => {
  const around = neighbourhood(model, SAMPLE_IDS.notifications);
  const role = (name: string) => around?.groups.find((group) => group.role === name)?.members;

  it("answers who depends on a shared list", () => {
    expect(around?.groups.map((group) => group.role)).toEqual([
      "triggered",
      "writers",
      "apps",
      "site",
    ]);
    expect(role("writers")).toHaveLength(7);
    expect(around?.references).toEqual({ flows: 8, apps: 1, solutions: 5 });
  });

  it("groups the writers by their own solution, the largest group first", () => {
    const groups = groupBySolution(model, role("writers") ?? []);

    expect(groups.map((group) => [group.solution, group.members.length])).toEqual([
      ["Customer Portal", 2],
      ["HR Onboarding", 2],
      ["Contract Management", 1],
      ["Field Service", 1],
      ["Purchase Requests", 1],
    ]);
    expect(groups[0]?.members.map((member) => member.kinds)).toEqual([["deletes"], ["creates"]]);
  });

  it("keeps a triggered flow that writes back out of the writers, and says how it writes back", () => {
    const [publish] = role("triggered") ?? [];

    expect(publish?.node.id).toBe(SAMPLE_IDS.publishNotification);
    expect(publish).toMatchObject({
      on: "create",
      refiredBy: ["creates"],
      writesBack: ["updates"],
    });
    expect(labels(role("writers"))).not.toContain(publish?.node.label);
  });

  it("names what starts a flow and what it writes", () => {
    const groups = neighbourhood(model, SAMPLE_IDS.processTaskOutcome)?.groups;

    expect(groups?.map((group) => [group.role, labels(group.members)])).toEqual([
      ["startedBy", ["ApprovalTasks"]],
      ["writes", ["AuditTrail", "PurchaseRequests"]],
    ]);
    expect(groups?.[0]?.members[0]?.conditions).toEqual(["Outcome != ''"]);
  });

  it("merges several verbs of one writer into one member", () => {
    const small = buildModel(
      makeGraph(
        [list("L"), flow("F")],
        [edge("F", "updates", "L"), edge("F", "creates", "L", { actions: ["Create item"] })],
      ),
    );

    expect(neighbourhood(small, "L")?.groups).toEqual([
      {
        role: "writers",
        members: [
          expect.objectContaining({ kinds: ["creates", "updates"], actions: ["Create item"] }),
        ],
      },
    ]);
  });
});

describe("relationSections", () => {
  it("groups a list's edges by kind group and direction, one entry per neighbour", () => {
    const sections = relationSections(model, SAMPLE_IDS.purchaseRequests);

    expect(sections.map((s) => [s.group, s.direction, s.entries.length])).toEqual([
      ["triggers", "out", 11],
      ["writes", "in", 12],
      ["reads", "in", 1],
      ["binds", "in", 1],
      ["contains", "in", 1],
    ]);
  });
});

describe("relationRows", () => {
  const rows = relationRows(model);

  it("has one row per edge, sorted by the source's label", () => {
    expect(rows).toHaveLength(164);
    expect(rows.filter((row) => row.group !== "contains")).toHaveLength(138);
    expect(rows[0]?.from.label).toBe("7e2b0f4a-1c33-4d1e-9a77-2f5c8b6d0a91");
  });

  it("files a row under the solutions both ends share", () => {
    const binding = rows.find(
      (row) => row.from.label === "Customer Portal" && row.to.id === SAMPLE_IDS.notifications,
    );

    expect(binding?.solutions).toEqual(["Customer Portal"]);
    expect(binding?.text).toContain("notifications");
  });
});

describe("nodeFacts", () => {
  it.each([
    [SAMPLE_IDS.purchaseRequests, { relations: 25, triggers: 11, writers: 12 }],
    [SAMPLE_IDS.purchaseRequestApp, { binds: 3, calls: 1 }],
    [SAMPLE_IDS.processTaskOutcome, { source: SAMPLE_IDS.approvalTasks, callers: 0 }],
  ])("sums up %s", (id, facts) => {
    expect(nodeFacts(model, id)).toMatchObject(facts);
  });
});
