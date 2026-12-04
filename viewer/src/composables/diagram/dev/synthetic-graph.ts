// Dev only: a large environment for measuring the overview (`/#/?synthetic=30` on `pnpm dev`). The
// caller guards it with `import.meta.env.DEV`, so a production build leaves it out.

import type { GraphEdge, GraphNode, Graph } from "@shared/types";

import { useRoute } from "vue-router";

import type { GraphModel } from "@/lib/graph";

import { provideGraph, useGraph } from "@/composables/useGraph";

const LISTS = 6;
const FLOWS = 9;

/**
 * `size` solutions of 18 nodes each (a site with six lists, a table, nine flows, an app), wired
 * like a real one: lists trigger flows, flows write to the next list and read the table, the app
 * binds three lists and calls a flow. Each solution's first list is shared with its predecessor,
 * whose last flow writes into it — so cards have edges between them.
 */
export function syntheticGraph(size: number): Graph {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const name = (s: number): string => `Solution ${String(s + 1).padStart(2, "0")}`;
  const site = (s: number): string => `https://contoso.sharepoint.com/sites/s${s}`;
  const listId = (s: number, i: number): string => `list:${site(s)}::l${i}`;
  const flowId = (s: number, i: number): string => `flow:s${s}-f${i}`;

  for (let s = 0; s < size; s++) {
    const own = [name(s)];
    const shared = s + 1 < size ? [name(s), name(s + 1)] : own;
    nodes.push({ id: `site:${site(s)}`, type: "site", label: `Site ${s + 1}`, solutions: shared });
    for (let i = 0; i < LISTS; i++) {
      const id = listId(s, i);
      const solutions = i === 0 ? [...new Set([...own, ...(s > 0 ? [name(s - 1)] : [])])] : own;
      nodes.push({ id, type: "list", label: `List ${s + 1}.${i + 1}`, site: site(s), solutions });
      edges.push({ from: `site:${site(s)}`, to: id, kind: "contains" });
    }
    nodes.push({ id: `table:t${s}`, type: "table", label: `table_${s + 1}`, solutions: own });

    for (let i = 0; i < FLOWS; i++) {
      const id = flowId(s, i);
      const state = i % 7 === 6 ? "disabled" : "enabled";
      nodes.push({ id, type: "flow", label: `Flow ${s + 1}.${i + 1}`, state, solutions: own });
      if (i < LISTS) {
        edges.push({ from: listId(s, i), to: id, kind: "triggers", refiredBy: ["creates"] });
      }
      edges.push({ from: id, to: listId(s, (i + 1) % LISTS), kind: i % 2 ? "updates" : "creates" });
      edges.push({ from: id, to: `table:t${s}`, kind: "reads" });
    }
    if (s + 1 < size)
      edges.push({ from: flowId(s, FLOWS - 1), to: listId(s + 1, 0), kind: "updates" });

    const app = `app:s${s}`;
    nodes.push({ id: app, type: "app", label: `App ${s + 1}`, solutions: own });
    for (let i = 0; i < 3; i++) edges.push({ from: app, to: listId(s, i), kind: "uses" });
    edges.push({ from: app, to: flowId(s, FLOWS - 2), kind: "calls" });
  }

  return {
    schemaVersion: 2,
    generatedAt: new Date(0).toISOString(),
    locale: "de",
    tenant: "Synthetic",
    environment: { environmentId: "synthetic" },
    sources: [],
    nodes,
    edges,
    warnings: [],
    selfTriggers: [],
    cascades: {},
    sharedSources: [],
  };
}

/**
 * The model the overview draws: the report's, or with `?synthetic=<solutions>` a generated one,
 * provided to everything below the page (inspector, sidebar) as if it were the report.
 */
export function useDevModel(): GraphModel {
  const graph = useGraph();
  const size = Number(useRoute().query.synthetic);
  if (!size) return graph.model;
  const synthetic = { ...syntheticGraph(size), locale: graph.locale };
  return provideGraph({ graph: synthetic, brand: graph.brand }).model;
}
