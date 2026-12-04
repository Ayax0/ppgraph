import type { GraphEdge, GraphNode, EdgeKind, NodeType, Graph } from "@shared/types";

import type { FindingKind, Severity } from "@/lib/meta";

export type { FindingKind } from "@/lib/meta";

/**
 * The group of nodes no solution owns. A grouping key, not a caption: the views word it
 * themselves, exactly as `GraphNode.solutions` leaves an empty list rather than a name.
 */
export const NO_SOLUTION = "";

/**
 * The graph, indexed once for every view. Built when the payload is read and never changed; views
 * derive what they show from it (roles, cascades, layouts) instead of keeping copies.
 */
export interface GraphModel {
  graph: Graph;
  nodes: ReadonlyMap<string, GraphNode>;
  /** Edges by their `from` node. */
  outgoing: ReadonlyMap<string, readonly GraphEdge[]>;
  /** Edges by their `to` node. */
  incoming: ReadonlyMap<string, readonly GraphEdge[]>;
  /** In display order: most objects first, then by name, the group without a solution last. */
  solutions: readonly SolutionSummary[];
  counts: Record<NodeType, number>;
  /** Edges per kind, for the filter panel ("legt an 30 · ändert 36 · löscht 4"). */
  edgeCounts: Record<EdgeKind, number>;
  /** Every edge but `contains`: what the views call a relation ("138 Beziehungen"). */
  relationCount: number;
  disabledFlows: number;
  /** Sources the collector read without an error (`graph.sources`). */
  sourcesRead: number;
  /** Ordered: severity, kind (`FINDING_KINDS`), solution, label. */
  findings: readonly Finding[];
  findingCounts: Record<Severity, number>;
  /** Findings by the node they are about (`Finding.nodes[0]`), in the order above. */
  findingsByNode: ReadonlyMap<string, readonly Finding[]>;
}

/** One solution as the shell, the overview and the search show it. */
export interface SolutionSummary {
  /** The solution's display name; nodes refer to it in `solutions`. Empty for the leftovers. */
  id: string;
  name: string;
  /** Two letters for the sidebar marker ("PR" for Purchase Requests). */
  abbreviation: string;
  /** Nodes drawn in this solution, shared ones and sites included ("25 Objekte"). */
  nodeCount: number;
  /** Lists and tables this solution shares with at least one other ("2 geteilt"). */
  sharedCount: number;
  /** Findings about a node drawn in this solution; a shared node's count in each of them. */
  findings: Record<Severity, number>;
}

export interface Finding {
  /** Stable across builds of the same environment (kind + node ids), so a finding can be linked. */
  id: string;
  kind: FindingKind;
  severity: Severity;
  /** The node the finding is about, first; then the others it involves. */
  nodes: readonly string[];
  /**
   * The one solution the finding is filed under: the subject's, `NO_SOLUTION` when no solution
   * owns it, null when it is drawn in several (a shared list).
   */
  solution: string | null;
  /** Write verbs involved (self-triggers). */
  verbs?: readonly EdgeKind[];
  /** Actions involved (self-triggers), as the flow names them. */
  actions?: readonly string[];
  /** Prose from the report itself (a build warning), already in the report locale. */
  detail?: string;
}
