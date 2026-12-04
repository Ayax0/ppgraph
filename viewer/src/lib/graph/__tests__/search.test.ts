import { describe, expect, it } from "vitest";

import type { SearchGroup } from "@/lib/graph";

import { createSearchIndex, buildModel, search } from "@/lib/graph";

import { sampleGraph, makeGraph, flow, list, app } from "./fixtures";

const index = createSearchIndex(
  buildModel(
    makeGraph(
      [
        list("Vorrechnung"),
        list("Alte Rechnungen"),
        list("Rechnungen"),
        list("Rechnung"),
        list("PurchaseRequests"),
        list("Lösungsliste"),
        list("Belege", ["A"], { siteId: "site:fin" }),
        { id: "site:fin", type: "site", label: "Rechnungswesen", solutions: ["A"] },
        flow("Rechnung prüfen"),
        app("Rechnungs-App"),
      ],
      [],
    ),
  ),
);

const labels = (groups: SearchGroup[], key: string) =>
  groups.find((group) => group.key === key)?.hits.map((hit) => hit.label);

describe("search", () => {
  it("ranks exact before prefix before word prefix before anywhere, then by its site", () => {
    expect(labels(search(index, "rechnung", 10), "data")).toEqual([
      "Rechnung",
      "Rechnungen",
      "Rechnungswesen",
      "Alte Rechnungen",
      "Vorrechnung",
      "Belege",
    ]);
  });

  it("treats a camel-case hump as the start of a word", () => {
    const [hit] = search(index, "requests")[0]?.hits ?? [];

    expect(hit).toMatchObject({ label: "PurchaseRequests", rank: 2, match: { start: 8, end: 16 } });
  });

  it("ignores case and diacritics, and highlights in the original label", () => {
    const [hit] = search(index, "LOSUNG")[0]?.hits ?? [];

    expect(hit).toMatchObject({ label: "Lösungsliste", rank: 1, match: { start: 0, end: 6 } });
  });

  it("groups lists, flows and apps in that order, each with its total", () => {
    const groups = search(index, "rechnung", 2);

    expect(groups.map((group) => [group.key, group.hits.length, group.total])).toEqual([
      ["data", 2, 6],
      ["flows", 1, 1],
      ["apps", 1, 1],
    ]);
  });

  it("finds a label by several words in any order", () => {
    expect(labels(search(index, "prüfen rechnung"), "flows")).toEqual(["Rechnung prüfen"]);
  });

  it("finds nothing for an empty query", () => {
    expect(search(index, "   ")).toEqual([]);
  });

  it("finds every flow of a solution by its name in the sample", () => {
    const groups = search(createSearchIndex(buildModel(sampleGraph())), "purch");

    expect(groups.find((group) => group.key === "flows")?.total).toBe(14);
    expect(groups[0]?.hits[0]).toMatchObject({
      label: "PurchaseRequests",
      match: { start: 0, end: 5 },
    });
    expect(
      groups.find((group) => group.key === "apps")?.hits.map((hit) => hit.target.kind),
    ).toContain("solution");
  });
});
