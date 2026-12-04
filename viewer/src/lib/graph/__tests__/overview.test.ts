import { describe, expect, it } from "vitest";

import { buildOverview, instanceId, buildModel } from "@/lib/graph";

import { sampleGraph, SAMPLE_IDS, makeGraph, flow, edge, list } from "./fixtures";

const overview = buildOverview(buildModel(sampleGraph()));
const card = (name: string) => overview.cards.find((c) => c.solution.name === name);

describe("instances", () => {
  it("draws a shared list once per solution, chained by mirror links", () => {
    const copies = overview.byNode.get(SAMPLE_IDS.notifications) ?? [];
    const mirrors = overview.edges.filter(
      (e) => e.kind === "mirrors" && copies.some((copy) => copy.id === e.from),
    );

    expect(copies.map((copy) => copy.solution)).toEqual([
      "Contract Management",
      "Customer Portal",
      "Field Service",
      "HR Onboarding",
      "Purchase Requests",
    ]);
    expect(copies.every((copy) => copy.copies === 5)).toBe(true);
    expect(copies[0]?.id).toBe(instanceId(SAMPLE_IDS.notifications, "Contract Management"));
    expect(mirrors).toHaveLength(4);
  });

  it("draws an edge inside the card where both ends meet", () => {
    const writes = overview.edges.filter(
      (e) => e.edge?.to === SAMPLE_IDS.notifications && e.kind === "creates",
    );

    expect(writes.every((e) => !e.crossing)).toBe(true);
    expect(
      writes.map((e) => overview.byId.get(e.from)?.solution === overview.byId.get(e.to)?.solution),
    ).not.toContain(false);
  });

  it("marks disabled and dead flows dormant, and their edges, but never a structural one", () => {
    const legacy = overview.byNode.get(SAMPLE_IDS.legacyScoreExport)?.[0];
    const rebuild = overview.byNode.get(SAMPLE_IDS.rebuildSearchIndex)?.[0];

    expect(legacy?.dormant).toBe("disabled");
    expect(rebuild?.dormant).toBe("dead");
    expect(overview.edges.filter((e) => e.from === legacy?.id).every((e) => e.dormant)).toBe(true);
    expect(
      overview.edges.some((e) => (e.kind === "contains" || e.kind === "mirrors") && e.dormant),
    ).toBe(false);
  });

  it("crosses cards when the ends never meet, and ties the two solutions", () => {
    const model = buildModel(
      makeGraph(
        [flow("f", "A"), list("l", ["B"]), list("s", ["A", "B"])],
        [edge("f", "creates", "l")],
      ),
    );
    const { edges, links } = buildOverview(model);

    expect(edges.filter((e) => e.kind === "creates")).toEqual([
      expect.objectContaining({
        from: instanceId("f", "A"),
        to: instanceId("l", "B"),
        crossing: true,
      }),
    ]);
    // One shared list plus the crossing edge.
    expect(links).toEqual([{ a: "A", b: "B", weight: 2 }]);
  });

  it("puts a node no solution owns into the leftovers group", () => {
    const { all } = buildOverview(buildModel(makeGraph([list("lost", [])], [])));

    expect(all.map((instance) => instance.solution)).toEqual([""]);
  });
});

describe("cards", () => {
  it("follows the solution order and collapses alike flows into one stack", () => {
    const purchase = card("Purchase Requests");

    expect(overview.cards.map((c) => c.solution.name)[0]).toBe("Purchase Requests");
    expect(purchase?.apps.map((a) => a.node.label)).toEqual([
      "Approval Inbox",
      "Purchase Request App",
    ]);
    expect(purchase?.flows[0]).toMatchObject({ kind: "stack", field: "StatusNumber" });
    expect(purchase?.flows).toHaveLength(7);
  });

  it("groups flows by the list that starts them, the busiest list first", () => {
    const labels = card("Purchase Requests")?.flows.map((entry) =>
      entry.kind === "stack" ? "stack" : entry.item.node.label.replace("Purchase Requests | ", ""),
    );

    expect(labels).toEqual([
      "stack",
      "Generate PDF",
      "Request deleted",
      "Send initial email",
      "Notify approver",
      "Process task outcome",
      "Archive closed requests",
    ]);
  });

  it("orders sections by size, own lists before shared ones, Dataverse last", () => {
    const sections = card("HR Onboarding")?.sections.map((s) => s.site?.node.label ?? s.kind);

    expect(sections).toEqual([
      "Human Resources",
      "Archive",
      "IT Services",
      "Customer Portal",
      "Purchasing",
      "dataverse",
    ]);
  });
});
