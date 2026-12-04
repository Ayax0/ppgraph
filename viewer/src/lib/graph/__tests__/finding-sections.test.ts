import { describe, expect, it } from "vitest";

import { findingSections, buildModel } from "@/lib/graph";

import { sampleGraph, makeGraph, list } from "./fixtures";

const summary = (graph: ReturnType<typeof sampleGraph>) =>
  findingSections(buildModel(graph).findings).map((section) => ({
    severity: section.severity,
    count: section.count,
    entries: section.entries.map((entry) =>
      entry.type === "single" ? entry.finding.kind : `${entry.kind} ×${entry.findings.length}`,
    ),
  }));

describe("findingSections", () => {
  it("folds the kinds that come by the dozen into one entry, counting every member", () => {
    expect(summary(sampleGraph())).toEqual([
      { severity: "critical", count: 1, entries: ["unguardedSelfTrigger"] },
      { severity: "warning", count: 2, entries: ["unresolvedList", "deadTrigger"] },
      {
        severity: "info",
        count: 17,
        entries: ["sharedSource ×4", "disabledFlow", "guardedSelfTrigger ×12"],
      },
    ]);
  });

  it("keeps a grouped kind with a single finding as a row of its own", () => {
    const shared = list("l", ["A", "B"]);
    const graph = makeGraph([shared], [], {
      sharedSources: [
        {
          node: "l",
          usedBy: [
            { solution: "A", links: 1 },
            { solution: "B", links: 1 },
          ],
        },
      ],
    });

    expect(summary(graph)).toEqual([{ severity: "info", count: 1, entries: ["sharedSource"] }]);
  });
});
