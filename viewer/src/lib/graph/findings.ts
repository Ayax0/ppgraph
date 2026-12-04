import type { GraphNode, Graph } from "@shared/types";

import type { Severity } from "@/lib/meta";

import { FINDING_KINDS, FINDING_META, SEVERITIES } from "@/lib/meta";

import type { FindingKind, GraphModel, Finding } from "./model";

import { isDataSource, collator } from "./util";
import { NO_SOLUTION } from "./model";

type Details = Pick<Finding, "actions" | "verbs">;

/**
 * What in this environment is broken or about to break. Read from the graph's own analysis
 * (self-triggers, shared sources) and from its structure; the build warnings stay prose and are
 * shown with the sources, not here.
 */
export function detectFindings(graph: Graph): Finding[] {
  const nodes = new Map(graph.nodes.map((node) => [node.id, node]));
  const finding = (kind: FindingKind, ids: string[], details: Details = {}): Finding => ({
    id: `${kind}:${ids.join("+")}`,
    kind,
    severity: FINDING_META[kind].severity,
    nodes: ids,
    solution: filedUnder(nodes.get(ids[0] ?? "")),
    ...details,
  });

  const found: Finding[] = [];
  for (const self of graph.selfTriggers) {
    const kind = self.guarded ? "guardedSelfTrigger" : "unguardedSelfTrigger";
    found.push(finding(kind, [self.flow, self.list], { verbs: self.verbs, actions: self.actions }));
  }
  for (const node of graph.nodes) {
    if (node.type === "list" && node.resolved === false)
      found.push(finding("unresolvedList", [node.id]));
    if (node.type === "flow" && node.state === "disabled")
      found.push(finding("disabledFlow", [node.id]));
  }
  for (const id of deadTriggers(graph)) found.push(finding("deadTrigger", [id]));
  for (const shared of graph.sharedSources) found.push(finding("sharedSource", [shared.node]));

  const compare = collator(graph.locale).compare;
  const label = (item: Finding): string => nodes.get(item.nodes[0] ?? "")?.label ?? "";
  return found.sort(
    (a, b) =>
      SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity) ||
      FINDING_KINDS.indexOf(a.kind) - FINDING_KINDS.indexOf(b.kind) ||
      solutionRank(a.solution) - solutionRank(b.solution) ||
      compare(a.solution ?? "", b.solution ?? "") ||
      compare(label(a), label(b)) ||
      a.id.localeCompare(b.id),
  );
}

/**
 * Lists and tables nothing triggers on: a write there starts no flow. Not a finding — it is how
 * most lists are — but the findings list mentions how many there are.
 */
export function quietSources(model: GraphModel): string[] {
  return model.graph.nodes
    .filter(isDataSource)
    .filter((node) => !model.outgoing.get(node.id)?.some((edge) => edge.kind === "triggers"))
    .map((node) => node.id);
}

/**
 * Flows only a canvas app can start (a PowerApps trigger) that no app and no flow calls. Usually
 * the flow was renamed after it was added to the app, which still calls it by the old name.
 */
function deadTriggers(graph: Graph): string[] {
  const called = new Set(graph.edges.filter((edge) => edge.kind === "calls").map((e) => e.to));
  return graph.nodes
    .filter((node) => node.type === "flow" && node.trigger?.kind === "app")
    .filter((node) => !called.has(node.id))
    .map((node) => node.id);
}

function filedUnder(node: GraphNode | undefined): string | null {
  const solutions = node?.solutions ?? [];
  if (solutions.length > 1) return null;
  return solutions[0] ?? NO_SOLUTION;
}

/** Named solutions first, then the leftovers, then findings that span several solutions. */
function solutionRank(solution: string | null): number {
  if (solution === null) return 2;
  return solution === NO_SOLUTION ? 1 : 0;
}

export type FindingEntry =
  { type: "group"; kind: FindingKind; findings: Finding[] } | { type: "single"; finding: Finding };

export interface SeveritySection {
  severity: Severity;
  /** Findings in it, a group counting all its members. */
  count: number;
  entries: FindingEntry[];
}

/**
 * The inbox: one section per severity that has findings, in their order; inside, the findings in
 * the order they come, the members of a grouped kind (`FINDING_META[kind].grouped`) folded into
 * one entry where the first stood. A grouped kind with a single finding stays a single row.
 */
export function findingSections(findings: readonly Finding[]): SeveritySection[] {
  return SEVERITIES.flatMap((severity) => {
    const own = findings.filter((finding) => finding.severity === severity);
    if (!own.length) return [];
    return [{ severity, count: own.length, entries: entriesOf(own) }];
  });
}

function entriesOf(findings: readonly Finding[]): FindingEntry[] {
  const entries: FindingEntry[] = [];
  const groups = new Map<FindingKind, Finding[]>();
  for (const finding of findings) {
    const members = findings.filter((other) => other.kind === finding.kind);
    if (!FINDING_META[finding.kind].grouped || members.length < 2) {
      entries.push({ type: "single", finding });
      continue;
    }
    if (groups.has(finding.kind)) continue;
    groups.set(finding.kind, members);
    entries.push({ type: "group", kind: finding.kind, findings: members });
  }
  return entries;
}
