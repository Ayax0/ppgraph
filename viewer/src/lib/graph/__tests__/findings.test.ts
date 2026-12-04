import { describe, expect, it } from "vitest";

import { detectFindings, quietSources, buildModel } from "@/lib/graph";

import { APP_TRIGGER, sampleGraph, SAMPLE_IDS, makeGraph, flow, edge, list, app } from "./fixtures";

describe("detectFindings", () => {
  it("finds what the sample report holds, most severe first and grouped by kind", () => {
    const model = buildModel(sampleGraph());

    expect(model.findingCounts).toEqual({ critical: 1, warning: 2, info: 17 });
    expect([...new Set(model.findings.map((finding) => finding.kind))]).toEqual([
      "unguardedSelfTrigger",
      "unresolvedList",
      "deadTrigger",
      "sharedSource",
      "disabledFlow",
      "guardedSelfTrigger",
    ]);
  });

  it("names the self-trigger's flow first, then its list, with the verbs and actions", () => {
    const [critical] = buildModel(sampleGraph()).findings;

    expect(critical).toMatchObject({
      id: `unguardedSelfTrigger:${SAMPLE_IDS.recalculateScores}+${SAMPLE_IDS.findings}`,
      severity: "critical",
      nodes: [SAMPLE_IDS.recalculateScores, SAMPLE_IDS.findings],
      solution: "Quality Audits",
      verbs: ["updates"],
      actions: ["Update item - score"],
    });
  });

  it("files a shared list under no single solution", () => {
    const shared = buildModel(sampleGraph()).findings.filter((f) => f.kind === "sharedSource");

    expect(shared.map((finding) => finding.solution)).toEqual([null, null, null, null]);
  });

  it("detects a dead trigger from the structure: an app trigger that nothing calls", () => {
    const graph = makeGraph(
      [
        flow("orphan", "A", { trigger: APP_TRIGGER }),
        flow("called", "A", { trigger: APP_TRIGGER }),
        app("app"),
      ],
      [edge("app", "calls", "called")],
    );

    const dead = detectFindings(graph).filter((finding) => finding.kind === "deadTrigger");

    expect(dead.map((finding) => finding.nodes[0])).toEqual(["orphan"]);
  });

  it("files a node no solution owns under the leftovers", () => {
    const graph = makeGraph([list("lost", [], { resolved: false })], []);

    expect(detectFindings(graph)).toEqual([
      expect.objectContaining({ kind: "unresolvedList", solution: "", severity: "warning" }),
    ]);
  });

  it("orders by solution, then label, inside one kind", () => {
    const graph = makeGraph(
      [
        flow("b", "Zeta", { state: "disabled" }),
        flow("c", "Alpha", { state: "disabled" }),
        flow("a", "Zeta", { state: "disabled" }),
      ],
      [],
    );

    expect(detectFindings(graph).map((finding) => finding.nodes[0])).toEqual(["c", "a", "b"]);
  });
});

describe("buildModel", () => {
  it("lists solutions by size and counts only shared lists and tables as shared", () => {
    const { solutions } = buildModel(sampleGraph());

    expect(solutions.map((s) => [s.name, s.abbreviation, s.nodeCount, s.sharedCount])).toEqual([
      ["Purchase Requests", "PR", 25, 2],
      ["HR Onboarding", "HO", 19, 2],
      ["Field Service", "FS", 18, 2],
      ["Contract Management", "CM", 16, 3],
      ["Quality Audits", "QA", 13, 1],
      ["Customer Portal", "CP", 11, 2],
    ]);
  });

  it("counts a finding in every solution that draws its node", () => {
    const { solutions } = buildModel(sampleGraph());
    const byName = new Map(solutions.map((solution) => [solution.name, solution.findings]));

    expect(byName.get("Quality Audits")).toEqual({ critical: 1, warning: 0, info: 2 });
    // Its two infos are the shared Notifications and Documents, filed under no single solution.
    expect(byName.get("Customer Portal")).toEqual({ critical: 0, warning: 2, info: 2 });
  });

  it("counts relations without the site containment, and edges per kind", () => {
    const model = buildModel(sampleGraph());

    expect(model.relationCount).toBe(138);
    expect(model.edgeCounts).toMatchObject({ triggers: 30, creates: 30, updates: 36, deletes: 4 });
    expect(model.sourcesRead).toBe(4);
    expect(model.findingsByNode.get(SAMPLE_IDS.recalculateScores)?.[0]?.kind).toBe(
      "unguardedSelfTrigger",
    );
  });
});

describe("quietSources", () => {
  it("lists the lists and tables nothing triggers on", () => {
    expect(quietSources(buildModel(sampleGraph()))).toHaveLength(14);
  });
});
