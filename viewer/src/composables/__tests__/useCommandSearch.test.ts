import { describe, expect, it } from "vitest";

import type { Translate } from "@/composables/useT";

import { sampleGraph, SAMPLE_IDS } from "@/lib/graph/__tests__/fixtures";
import { describeTarget } from "@/composables/useCommandSearch";
import { translate } from "@/composables/useT";
import { buildModel } from "@/lib/graph";

const model = buildModel(sampleGraph());
const t: Translate = (key, params) => translate("de", key, params);

function describeNode(id: string): string {
  const node = model.nodes.get(id);
  if (!node) throw new Error(`The sample report lacks ${id}.`);
  return describeTarget(model, t, { kind: "node", node });
}

const archivedRequests = "list:https://contoso.sharepoint.com/sites/archive::archivedrequests";

describe("describeTarget", () => {
  it("places a list by site, solutions and the distinct flows it triggers", () => {
    expect(describeNode(SAMPLE_IDS.purchaseRequests)).toBe(
      "SharePoint-Liste · Purchasing · in 2 Lösungen · triggert 11 Flows",
    );
  });

  it("names a list's only solution and says when it triggers nothing", () => {
    expect(describeNode(archivedRequests)).toBe(
      "SharePoint-Liste · Archive · Purchase Requests · kein Trigger",
    );
  });

  it("says what starts a flow, from where, and under which condition", () => {
    expect(describeNode(SAMPLE_IDS.processTaskOutcome)).toBe(
      "item created or modified · ApprovalTasks · nur wenn Outcome != ''",
    );
    expect(describeNode(SAMPLE_IDS.legacyScoreExport)).toMatch(/^Deaktiviert · /);
  });

  it("counts what an app binds and calls, in its own solution", () => {
    expect(describeNode(SAMPLE_IDS.purchaseRequestApp)).toBe(
      "Canvas App · Purchase Requests · 3 Datenquellen · 1 Flow",
    );
  });

  it("sizes a solution by its objects", () => {
    const [solution] = model.solutions;
    if (!solution) throw new Error("The sample report has no solution.");

    expect(describeTarget(model, t, { kind: "solution", solution })).toBe(
      `Lösung · ${solution.nodeCount} Objekte`,
    );
  });
});
