import type { GraphNode } from "@shared/types";

import type { Neighbourhood, RoleMember, GraphModel, Role } from "@/lib/graph";
import type { FocusSection, FlowItem } from "@/lib/layout/flow";

import { groupBySolution, isDataSource } from "@/lib/graph";
import { EDGE_META } from "@/lib/meta";

import type { DiagramFilter, DrawnEdge } from "../shared";

import { isKindShown, isNodeShown, mergeEdges } from "../shared";

/** A captioned block of neighbours in one role. */
export interface FocusRole {
  role: Role;
  members: RoleMember[];
  /** Grouped by solution: how many solutions. */
  solutions: number | null;
}

/** A solution's members in a grouped role, drawn as one card with a row each. */
export interface FocusGroup {
  solution: string;
  members: RoleMember[];
  expanded: boolean;
}

/** The neighbourhood as the focus layout takes it, after the filter. */
export interface FocusScene {
  centre: GraphNode;
  /** The centre's site, drawn as a frame around it. */
  frame: GraphNode | null;
  left: FocusSection[];
  right: FocusSection[];
  /** Merged per pair and style; an end in a folded group is moved to the group. */
  edges: DrawnEdge[];
  /** Section id → its role and members, for the caption. */
  roles: ReadonlyMap<string, FocusRole>;
  groups: ReadonlyMap<string, FocusGroup>;
  /** Every neighbour drawn, by node id. */
  members: ReadonlyMap<string, RoleMember>;
  /** Member → its group: rows are drawn by the group node, edges end there on the canvas. */
  rowOf: ReadonlyMap<string, string>;
}

export interface FocusSceneOptions {
  filter: DiagramFilter;
  /** Groups folded to their header. */
  collapsed: ReadonlySet<string>;
  /** Plain items' heights: a second line needs the full node, one line is lower. */
  heightOf: (member: RoleMember, role: Role) => number;
}

/** Who writes into the centre (and who starts it) stands left of it; everything else right. */
function isLeft(role: Role, centre: GraphNode): boolean {
  if (role === "writers" || role === "startedBy" || role === "callers") return true;
  return role === "unclear" && isDataSource(centre);
}

/** Writers into a list or table come from many solutions: one card each. */
function isGrouped(role: Role, centre: GraphNode): boolean {
  return isLeft(role, centre) && isDataSource(centre);
}

export function groupId(role: Role, solution: string): string {
  return `group:${role}:${solution}`;
}

export function sectionId(role: Role): string {
  return `role:${role}`;
}

/**
 * Left the writers (grouped by their solution), in the middle the node in its site, right the
 * rest by role; edges between the centre and each neighbour, one per style.
 */
export function focusScene(
  model: GraphModel,
  hood: Neighbourhood,
  options: FocusSceneOptions,
): FocusScene {
  const centre = hood.node;
  const roles = new Map<string, FocusRole>();
  const groups = new Map<string, FocusGroup>();
  const members = new Map<string, RoleMember>();
  const rowOf = new Map<string, string>();
  const drawnAs = new Map<string, string>();
  const left: FocusSection[] = [];
  const right: FocusSection[] = [];
  let frame: GraphNode | null = null;

  for (const group of hood.groups) {
    const shown = group.members.filter((member) => isNodeShown(options.filter, member.node));
    if (group.role === "site") {
      frame = shown[0]?.node ?? null;
      continue;
    }
    if (!shown.length) continue;
    for (const member of shown) members.set(member.node.id, member);

    const id = sectionId(group.role);
    const grouped = isGrouped(group.role, centre);
    const solutions = grouped ? groupBySolution(model, shown) : [];
    roles.set(id, {
      role: group.role,
      members: shown,
      solutions: grouped ? solutions.length : null,
    });

    const items: FlowItem[] = grouped
      ? solutions.map(({ solution, members: list }) => {
          const key = groupId(group.role, solution);
          const expanded = !options.collapsed.has(key);
          groups.set(key, { solution, members: list, expanded });
          for (const { node } of list) {
            rowOf.set(node.id, key);
            drawnAs.set(node.id, expanded ? node.id : key);
          }
          return { id: key, rows: list.map(({ node }) => node.id), expanded };
        })
      : shown.map((member) => {
          drawnAs.set(member.node.id, member.node.id);
          return { id: member.node.id, height: options.heightOf(member, group.role) };
        });
    (isLeft(group.role, centre) ? left : right).push({ id, items });
  }

  drawnAs.set(centre.id, centre.id);
  // One line per neighbour and style: a flow that creates and updates the list writes once. A
  // folded group's line counts its members.
  const seen = new Set<string>();
  const touching = [
    ...(model.outgoing.get(centre.id) ?? []),
    ...(model.incoming.get(centre.id) ?? []),
  ];
  const edges = mergeEdges(
    touching.flatMap((edge) => {
      if (edge.kind === "contains" || !isKindShown(options.filter, edge.kind)) return [];
      const key = `${edge.from}>${edge.to}|${EDGE_META[edge.kind].style}`;
      const from = drawnAs.get(edge.from);
      const to = drawnAs.get(edge.to);
      if (!from || !to || seen.has(key)) return [];
      seen.add(key);
      return [{ from, to, kind: edge.kind }];
    }),
  );

  return { centre, frame, left, right, edges, roles, groups, members, rowOf };
}
