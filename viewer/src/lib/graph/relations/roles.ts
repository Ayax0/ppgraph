import type { TriggerClass, GraphNode, EdgeKind, NodeType } from "@shared/types";

import { WRITE_KINDS } from "@/lib/meta";

import type { GraphModel } from "../model";

import { ownSolution, sortKinds, refiresOf, collator, push } from "../util";
import { NO_SOLUTION } from "../model";

/** What a neighbour is to the node in the centre of the dependencies view. */
export type Role =
  // around a list or a table
  | "triggered"
  | "startedBy"
  | "writers"
  | "unclear"
  | "readers"
  | "callers"
  // around a flow (and `unclear`)
  | "writes"
  | "reads"
  | "calls"
  | "binds"
  | "lists"
  // around an app (and `calls`) and a site
  | "apps"
  | "site";

interface RoleSpec {
  role: Role;
  direction: "out" | "in";
  kinds: readonly EdgeKind[];
}

const DATA_ROLES: readonly RoleSpec[] = [
  { role: "triggered", direction: "out", kinds: ["triggers"] },
  { role: "writers", direction: "in", kinds: WRITE_KINDS },
  { role: "unclear", direction: "in", kinds: ["other"] },
  { role: "readers", direction: "in", kinds: ["reads"] },
  { role: "apps", direction: "in", kinds: ["uses"] },
  { role: "site", direction: "in", kinds: ["contains"] },
];

/**
 * The roles around each type of node, in the order they claim a neighbour. A flow that a list
 * triggers and that writes back into it is "triggered", not also a writer: one neighbour, one
 * place, ranked by what matters most about the relationship.
 */
const ROLES: Record<NodeType, readonly RoleSpec[]> = {
  list: DATA_ROLES,
  table: DATA_ROLES,
  flow: [
    { role: "startedBy", direction: "in", kinds: ["triggers"] },
    { role: "callers", direction: "in", kinds: ["calls"] },
    { role: "writes", direction: "out", kinds: WRITE_KINDS },
    { role: "unclear", direction: "out", kinds: ["other"] },
    { role: "reads", direction: "out", kinds: ["reads"] },
    { role: "calls", direction: "out", kinds: ["calls"] },
  ],
  app: [
    { role: "binds", direction: "out", kinds: ["uses"] },
    { role: "calls", direction: "out", kinds: ["calls"] },
  ],
  site: [{ role: "lists", direction: "out", kinds: ["contains"] }],
};

export interface RoleMember {
  node: GraphNode;
  /** The kinds of the edges that earned the role, in reading order ("legt an · ändert"). */
  kinds: EdgeKind[];
  actions: string[];
  /** Over a `triggers` edge: what the trigger reacts to, its conditions, the writes that fire it. */
  on: TriggerClass | null;
  conditions: readonly string[];
  refiredBy: readonly EdgeKind[] | null;
  /** A triggered flow that also writes back into the centre, with these verbs ("ändert zurück"). */
  writesBack: EdgeKind[];
  /** The member's own solution, the key writers are grouped by; `NO_SOLUTION` for none. */
  solution: string;
}

export interface RoleGroup {
  role: Role;
  /** By label. */
  members: RoleMember[];
}

export interface Neighbourhood {
  node: GraphNode;
  /** Only roles with members, in display order; every neighbour sits in exactly one. */
  groups: RoleGroup[];
  /**
   * The flows and apps that refer to the node and would break with it: "8 Cloud Flows und
   * 1 Canvas App in 5 Lösungen verweisen auf diese Liste". What the node calls itself is left out.
   */
  references: { flows: number; apps: number; solutions: number };
}

export interface SolutionGroup {
  solution: string;
  members: RoleMember[];
}

/** Who does what around one node: the dependencies view and the inspector tell the same story. */
export function neighbourhood(model: GraphModel, id: string): Neighbourhood | null {
  const node = model.nodes.get(id);
  if (!node) return null;

  const compare = collator(model.graph.locale).compare;
  const claimed = new Set([id]);
  const groups: RoleGroup[] = [];
  for (const spec of ROLES[node.type]) {
    const members = collectRole(model, id, spec, claimed);
    for (const member of members) claimed.add(member.node.id);
    if (members.length > 0) {
      groups.push({
        role: spec.role,
        members: members.sort((a, b) => compare(a.node.label, b.node.label)),
      });
    }
  }
  return { node, groups, references: countReferences(groups) };
}

/** Members by their own solution: the largest group first, members without a solution last. */
export function groupBySolution(
  model: GraphModel,
  members: readonly RoleMember[],
): SolutionGroup[] {
  const groups = new Map<string, RoleMember[]>();
  for (const member of members) push(groups, member.solution, member);

  const compare = collator(model.graph.locale).compare;
  return [...groups]
    .map(([solution, list]) => ({ solution, members: list }))
    .sort(
      (a, b) =>
        Number(a.solution === NO_SOLUTION) - Number(b.solution === NO_SOLUTION) ||
        b.members.length - a.members.length ||
        compare(a.solution, b.solution),
    );
}

function collectRole(
  model: GraphModel,
  id: string,
  spec: RoleSpec,
  claimed: ReadonlySet<string>,
): RoleMember[] {
  const outgoing = spec.direction === "out";
  const edges = (outgoing ? model.outgoing : model.incoming).get(id) ?? [];
  const members = new Map<string, RoleMember>();

  for (const edge of edges) {
    if (!spec.kinds.includes(edge.kind)) continue;
    const otherId = outgoing ? edge.to : edge.from;
    const other = model.nodes.get(otherId);
    if (!other || claimed.has(otherId)) continue;

    const member = members.get(otherId) ?? emptyMember(other);
    member.kinds = sortKinds([...member.kinds, edge.kind]);
    member.actions.push(...(edge.actions ?? []));
    if (edge.kind === "triggers") {
      member.on = edge.on ?? null;
      member.conditions = edge.conditions ?? [];
      member.refiredBy = refiresOf(edge);
    }
    members.set(otherId, member);
  }

  if (spec.role === "triggered") {
    for (const member of members.values())
      member.writesBack = writesInto(model, member.node.id, id);
  }
  return [...members.values()];
}

function emptyMember(node: GraphNode): RoleMember {
  return {
    node,
    kinds: [],
    actions: [],
    on: null,
    conditions: [],
    refiredBy: null,
    writesBack: [],
    solution: ownSolution(node),
  };
}

function writesInto(model: GraphModel, from: string, to: string): EdgeKind[] {
  const edges = model.outgoing.get(from) ?? [];
  return sortKinds(
    edges
      .filter((edge) => edge.to === to && WRITE_KINDS.includes(edge.kind))
      .map((edge) => edge.kind),
  );
}

function countReferences(groups: readonly RoleGroup[]): Neighbourhood["references"] {
  const referring = groups
    .filter((group) => group.role !== "calls")
    .flatMap((group) => group.members)
    .filter((member) => member.node.type === "flow" || member.node.type === "app");
  const solutions = new Set(referring.map((member) => member.solution));
  solutions.delete(NO_SOLUTION);
  return {
    flows: referring.filter((member) => member.node.type === "flow").length,
    apps: referring.filter((member) => member.node.type === "app").length,
    solutions: solutions.size,
  };
}
