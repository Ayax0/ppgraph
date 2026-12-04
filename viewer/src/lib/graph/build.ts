import type { GraphEdge, GraphNode, EdgeKind, NodeType, Graph } from "@shared/types";

import type { Severity } from "@/lib/meta";

import type { SolutionSummary, GraphModel, Finding } from "./model";

import { isDataSource, solutionsOf, collator, push } from "./util";
import { detectFindings } from "./findings";
import { NO_SOLUTION } from "./model";

function groupBy(edges: readonly GraphEdge[], key: "from" | "to"): Map<string, GraphEdge[]> {
  const groups = new Map<string, GraphEdge[]>();
  for (const edge of edges) push(groups, edge[key], edge);
  return groups;
}

function abbreviate(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? words.map((word) => word[0]).join("") : name;
  return letters.slice(0, 2).toUpperCase();
}

const noFindings = (): Record<Severity, number> => ({ critical: 0, warning: 0, info: 0 });

/**
 * Sites are shared by nature (every solution reaching one of their lists draws them), so the
 * "geteilt" count only names what a write can cross: lists and tables.
 */
function isShared(node: GraphNode): boolean {
  return isDataSource(node) && (node.solutions?.length ?? 0) > 1;
}

function summarise(graph: Graph, findingsByNode: Map<string, Finding[]>): SolutionSummary[] {
  const members = new Map<string, GraphNode[]>();
  for (const node of graph.nodes)
    for (const solution of solutionsOf(node)) push(members, solution, node);

  const summaries = [...members].map(([id, nodes]): SolutionSummary => {
    const findings = noFindings();
    for (const node of nodes) {
      for (const finding of findingsByNode.get(node.id) ?? []) findings[finding.severity]++;
    }
    return {
      id,
      name: id,
      abbreviation: abbreviate(id),
      nodeCount: nodes.length,
      sharedCount: nodes.filter(isShared).length,
      findings,
    };
  });

  const compare = collator(graph.locale).compare;
  return summaries.sort(
    (a, b) =>
      Number(a.id === NO_SOLUTION) - Number(b.id === NO_SOLUTION) ||
      b.nodeCount - a.nodeCount ||
      compare(a.name, b.name),
  );
}

/** Indexes the payload's graph once; every view reads from the result. */
export function buildModel(graph: Graph): GraphModel {
  const counts: Record<NodeType, number> = { list: 0, table: 0, flow: 0, app: 0, site: 0 };
  for (const node of graph.nodes) counts[node.type]++;

  const edgeCounts: Record<EdgeKind, number> = {
    triggers: 0,
    creates: 0,
    updates: 0,
    deletes: 0,
    reads: 0,
    other: 0,
    uses: 0,
    calls: 0,
    contains: 0,
  };
  for (const edge of graph.edges) edgeCounts[edge.kind]++;

  const findings = detectFindings(graph);
  const findingCounts = noFindings();
  const findingsByNode = new Map<string, Finding[]>();
  for (const finding of findings) {
    findingCounts[finding.severity]++;
    push(findingsByNode, finding.nodes[0] ?? "", finding);
  }

  return {
    graph,
    nodes: new Map(graph.nodes.map((node) => [node.id, node])),
    outgoing: groupBy(graph.edges, "from"),
    incoming: groupBy(graph.edges, "to"),
    solutions: summarise(graph, findingsByNode),
    counts,
    edgeCounts,
    relationCount: graph.edges.length - edgeCounts.contains,
    disabledFlows: graph.nodes.filter((node) => node.state === "disabled").length,
    sourcesRead: graph.sources.filter((source) => source.ok).length,
    findings,
    findingCounts,
    findingsByNode,
  };
}
