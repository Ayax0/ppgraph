import { describe, expect, it } from "vitest";

import type { RowFilter } from "@/lib/graph";

import { relationRows, searchRows, filterRows, rowSubject, buildModel } from "@/lib/graph";

import { makeGraph, edge, flow, list, app } from "./fixtures";

function rows() {
  const graph = makeGraph(
    [
      { id: "s", type: "site", label: "Purchasing", solutions: ["Lösung A"] },
      list("l", ["Lösung A"], { label: "Requests" }),
      flow("f", "Lösung A", { label: "Approve request" }),
      flow("off", "Lösung A", { label: "Old export", state: "disabled" }),
      app("a", "Lösung A", { label: "Request app" }),
    ],
    [
      edge("s", "contains", "l"),
      edge("l", "triggers", "f", { conditions: ["Status == 'Open'"] }),
      edge("f", "updates", "l", { actions: ["Update item - status"] }),
      edge("off", "reads", "l"),
      edge("a", "uses", "l"),
    ],
  );
  return relationRows(buildModel(graph));
}

const SHOW_ALL: RowFilter = {
  hiddenTypes: new Set(),
  hiddenGroups: new Set(),
  showDisabled: true,
  showContains: true,
};

const kinds = (list: { kind: string }[]) => list.map((row) => row.kind).sort();

describe("filterRows", () => {
  it("lists `contains` rows only while sites are drawn as edges", () => {
    expect(kinds(filterRows(rows(), SHOW_ALL))).toContain("contains");
    expect(kinds(filterRows(rows(), { ...SHOW_ALL, showContains: false }))).not.toContain(
      "contains",
    );
  });

  it.each([
    ["a hidden type at either end", { hiddenTypes: new Set(["app"] as const) }, ["uses"]],
    ["a hidden group", { hiddenGroups: new Set(["writes"] as const) }, ["updates"]],
    ["a disabled flow while those are hidden", { showDisabled: false }, ["reads"]],
    ["other nodes while narrowed to one", { node: "f" }, ["contains", "reads", "uses"]],
  ])("drops the rows of %s", (_, change, dropped) => {
    const kept = kinds(filterRows(rows(), { ...SHOW_ALL, ...change }));

    expect(kept).toEqual(kinds(rows()).filter((kind) => !dropped.includes(kind)));
  });
});

describe("searchRows", () => {
  it("matches every word, ignoring case and accents, across labels, solutions and conditions", () => {
    const found = searchRows(rows(), "LOSUNG approve open");

    expect(found.map((row) => row.id)).toEqual(["l|f|triggers"]);
  });

  it("keeps every row for an empty query", () => {
    expect(searchRows(rows(), "  ")).toHaveLength(rows().length);
  });
});

describe("rowSubject", () => {
  it("opens the flow a trigger starts, otherwise the end that acts", () => {
    const [byId] = [new Map(rows().map((row) => [row.id, row]))];
    const subject = (id: string) => {
      const row = byId.get(id);
      return row ? rowSubject(row) : undefined;
    };

    expect(subject("l|f|triggers")).toBe("f");
    expect(subject("f|l|updates")).toBe("f");
    expect(subject("a|l|uses")).toBe("a");
  });
});
