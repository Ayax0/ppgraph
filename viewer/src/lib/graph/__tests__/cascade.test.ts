import type { CascadeStep, EdgeKind } from "@shared/types";

import { describe, expect, it } from "vitest";

import type { CascadeFlow, CascadeNode } from "@/lib/graph";

import { cascadePath, buildModel, cascade } from "@/lib/graph";

import { sampleGraph, SAMPLE_IDS, makeGraph, flow, edge, list } from "./fixtures";

const sample = buildModel(sampleGraph());
const label = (item: CascadeNode | undefined): string =>
  sample.nodes.get(item?.nodeId ?? "")?.label ?? "";

function step(
  flowId: string,
  writes: CascadeStep["writes"] = [],
  conditions: string[] = [],
): CascadeStep {
  return { flow: flowId, conditions, writes };
}

describe("cascade on the sample", () => {
  const result = cascade(sample, SAMPLE_IDS.purchaseRequests, "update");
  const items = new Map(result.nodes.map((item) => [item.id, item]));

  it("sums up how far an update reaches", () => {
    expect(result.summary).toMatchObject({ direct: 10, depth: 3, flows: 13, truncated: false });
  });

  it("finds the chain writing back, and every flow it restarts guarded by a condition", () => {
    expect(result.summary.cycles).toBeGreaterThan(0);
    expect(result.summary.restarted).toHaveLength(10);
    expect(result.summary.unguarded).toEqual([]);
  });

  it("stacks the eight flows that differ only by their status condition", () => {
    expect(result.stacks).toHaveLength(1);
    const [stack] = result.stacks;
    expect(stack?.members).toHaveLength(8);
    expect(stack?.field).toBe("StatusNumber");
    expect(stack?.shared).toEqual(["Action == 'Create approval task'"]);
    expect(stack?.members.map((id) => label(items.get(id)))[0]).toBe(
      "Purchase Requests | 10 Requester revision",
    );
  });

  it("shows a flow the verb does not start in stage 1, unconnected and last", () => {
    const stage1 = result.columns.find((column) => column.stage === 1);
    const last = items.get(stage1?.items.slice(-1)[0] ?? "");

    expect(label(last)).toBe("Purchase Requests | Request deleted");
    expect(last).toMatchObject({ role: "flow", skipped: true });
    expect(result.edges.some((e) => e.to === last?.id)).toBe(false);
  });

  it("says why the chain stops at each written list", () => {
    const ends = result.nodes
      .filter((item) => item.role === "target")
      .map((item) => [item.column, label(item), item.end]);

    expect(ends).toEqual(
      expect.arrayContaining([
        [2, "ApprovalTasks", null],
        [2, "PurchaseRequests", "cycle"],
        [4, "AuditTrail", "noTrigger"],
        [4, "Notifications", null],
        [6, "Notifications", "notRefired"],
      ]),
    );
  });

  it("names what touches the list outside the cascade", () => {
    expect(result.outside.writers).toHaveLength(2);
    expect(result.outside.readers).toHaveLength(1);
    expect(result.outside.apps).toEqual([SAMPLE_IDS.purchaseRequestApp]);
  });

  it("walks the path from the list to the write back into the chain", () => {
    const end = result.nodes.find(
      (item) => item.column === 4 && item.role === "target" && item.end === "cycle",
    );
    const path = cascadePath(result, end?.id ?? "");

    expect(path.map((s) => [label(s.item), s.kinds])).toEqual([
      ["PurchaseRequests", ["updates"]],
      ["Purchase Requests | 10 Requester revision", ["triggers"]],
      ["ApprovalTasks", ["creates", "updates"]],
      ["Purchase Requests | Process task outcome", ["triggers"]],
      ["PurchaseRequests", ["updates"]],
    ]);
  });
});

describe("cascade on small graphs", () => {
  /** A list starting three flows, one per verb. */
  function perVerb() {
    const trigger = (to: string, refiredBy: EdgeKind[]) => edge("L", "triggers", to, { refiredBy });
    return buildModel(
      makeGraph(
        [list("L"), flow("onCreate"), flow("onUpdate"), flow("onDelete")],
        [
          trigger("onCreate", ["creates"]),
          trigger("onUpdate", ["updates"]),
          trigger("onDelete", ["deletes"]),
        ],
        { cascades: { L: [step("onCreate"), step("onUpdate"), step("onDelete")] } },
      ),
    );
  }

  it.each([
    ["create", "onCreate"],
    ["update", "onUpdate"],
    ["delete", "onDelete"],
  ] as const)("follows only the flows a %s starts", (verb, started) => {
    const result = cascade(perVerb(), "L", verb);
    const flows = result.nodes.filter((item): item is CascadeFlow => item.role === "flow");

    expect(flows.filter((f) => !f.skipped).map((f) => f.nodeId)).toEqual([started]);
    expect(flows.filter((f) => f.skipped)).toHaveLength(2);
    expect(result.summary.direct).toBe(1);
  });

  it.each([
    [[], ["F"]],
    [["Status == 'Open'"], []],
  ])(
    "calls a loop back into the list unguarded only without a condition (%j)",
    (conditions, unguarded) => {
      const model = buildModel(
        makeGraph(
          [list("L"), flow("F")],
          [edge("L", "triggers", "F", { conditions }), edge("F", "updates", "L")],
          {
            cascades: {
              L: [
                step(
                  "F",
                  [{ list: "L", verb: "updates", actions: [], cycle: true, next: [] }],
                  conditions,
                ),
              ],
            },
          },
        ),
      );

      const { summary } = cascade(model, "L", "update");

      expect(summary).toMatchObject({ cycles: 1, restarted: ["F"], unguarded });
    },
  );

  it("does not stack two alike flows", () => {
    const model = buildModel(
      makeGraph(
        [list("L"), list("M"), flow("F1"), flow("F2")],
        [edge("L", "triggers", "F1"), edge("L", "triggers", "F2")],
        {
          cascades: {
            L: ["F1", "F2"].map((id) =>
              step(id, [{ list: "M", verb: "creates", actions: [], cycle: false, next: [] }]),
            ),
          },
        },
      ),
    );

    expect(cascade(model, "L", "create").stacks).toEqual([]);
  });

  it("is empty for a list nothing triggers on", () => {
    const result = cascade(buildModel(makeGraph([list("L")], [])), "L", "update");

    expect(result.nodes.map((item) => item.role)).toEqual(["source"]);
    expect(result.summary).toMatchObject({ direct: 0, depth: 0, flows: 0 });
  });
});
