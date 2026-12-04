import type { GraphEdge, GraphNode, EdgeKind, Graph } from "@shared/types";

import { isPayload } from "@/lib/payload";

import sample from "../../../../../examples/sample-report/graph.json";

/** The sample report (86 nodes, 164 edges, 6 solutions), worded as the dev server serves it. */
export function sampleGraph(): Graph {
  const graph: unknown = structuredClone(sample);
  const payload = { graph, brand: {} };
  if (!isPayload(payload)) throw new Error("The sample report is not a ppgraph graph.");
  return { ...payload.graph, locale: "de" };
}

export const SAMPLE_IDS = {
  purchaseRequests: "list:https://contoso.sharepoint.com/sites/purchasing::purchaserequests",
  approvalTasks: "list:https://contoso.sharepoint.com/sites/purchasing::approvaltasks",
  notifications: "list:https://contoso.sharepoint.com/sites/portal::notifications",
  findings: "list:https://contoso.sharepoint.com/sites/quality::findings",
  recalculateScores: "flow:00000000-0000-4000-8000-000000000032",
  processTaskOutcome: "flow:00000000-0000-4000-8000-000000000017",
  publishNotification: "flow:00000000-0000-4000-8000-000000000045",
  rebuildSearchIndex: "flow:00000000-0000-4000-8000-000000000048",
  legacyScoreExport: "flow:00000000-0000-4000-8000-000000000037",
  purchaseRequestApp: "app:00000000-0000-4000-8000-000000000023",
} as const;

/** A graph of only what a test needs. */
export function makeGraph(
  nodes: GraphNode[],
  edges: GraphEdge[],
  extra: Partial<Graph> = {},
): Graph {
  return {
    schemaVersion: 2,
    generatedAt: "2026-01-01T00:00:00.000Z",
    locale: "de",
    tenant: "Test",
    environment: { environmentId: "env" },
    sources: [],
    nodes,
    edges,
    warnings: [],
    selfTriggers: [],
    cascades: {},
    sharedSources: [],
    ...extra,
  };
}

export function list(
  id: string,
  solutions: string[] = ["A"],
  extra: Partial<GraphNode> = {},
): GraphNode {
  return { id, type: "list", label: id, solutions, ...extra };
}

export function flow(id: string, solution = "A", extra: Partial<GraphNode> = {}): GraphNode {
  return {
    id,
    type: "flow",
    label: id,
    solutionName: solution,
    solutions: [solution],
    state: "enabled",
    ...extra,
  };
}

export function app(id: string, solution = "A", extra: Partial<GraphNode> = {}): GraphNode {
  return { id, type: "app", label: id, solutionName: solution, solutions: [solution], ...extra };
}

export function edge(
  from: string,
  kind: EdgeKind,
  to: string,
  extra: Partial<GraphEdge> = {},
): GraphEdge {
  return { from, to, kind, ...extra };
}

/** A PowerApps V2 trigger: only a canvas app can start the flow. */
export const APP_TRIGGER: NonNullable<GraphNode["trigger"]> = {
  kind: "app",
  label: "from a canvas app",
  on: "call",
  conditions: [],
  conditionsRaw: [],
  connector: null,
};
