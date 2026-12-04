import type { GraphNode } from "@shared/types";

import type { EntityNodeData, NodeRowData, CanvasNode } from "@/components/graph/nodes";
import type { TranslationKey, Translate } from "@/composables/useT";
import type { RoleMember, GraphModel, Role } from "@/lib/graph";
import type { CanvasEdge } from "@/components/graph/edges";
import type { FocusLayout } from "@/lib/layout/flow";

import { NODE_TYPES, EDGE_META, NODE_META } from "@/lib/meta";
import { solutionsOf, siteLabel } from "@/lib/graph";
import { FOCUS } from "@/lib/layout/flow";

import type { FocusScene, FocusRole } from "./scene";

import { markerSeverity, triggerHint, nodeLabel, placement } from "../shared";

export interface FocusCanvasInput {
  model: GraphModel;
  scene: FocusScene;
  layout: FocusLayout;
  /** The neighbour selected; the centre stands selected while there is none. */
  selected: string | null;
  t: Translate;
  locale: string;
}

const ROLE_KEYS: Record<Role, TranslationKey> = {
  triggered: "impactRoleTriggered",
  startedBy: "impactRoleStartedBy",
  writers: "impactRoleWriters",
  unclear: "impactRoleUnclear",
  readers: "impactRoleReaders",
  callers: "impactRoleCallers",
  writes: "impactRoleWrites",
  reads: "impactRoleReads",
  calls: "impactRoleCalls",
  binds: "impactRoleBinds",
  lists: "impactRoleLists",
  apps: "impactRoleApps",
  site: "impactRoleSite",
};

/** A box with one line of text; with a second line it takes the layout's full node height. */
const ONE_LINE = 32;

/** "7 Cloud Flows · 5 Lösungen", "1 Cloud Flow · ändert zurück". */
function captionDetail(entry: FocusRole, t: Translate): string {
  const parts = NODE_TYPES.flatMap((type) => {
    const count = entry.members.filter(({ node }) => node.type === type).length;
    return count ? [t(NODE_META[type].countKey, { count })] : [];
  });
  if (entry.solutions !== null) parts.push(t("commonSolutionCount", { count: entry.solutions }));
  const back = [...new Set(entry.members.flatMap(({ writesBack }) => writesBack))];
  if (back.length) {
    const verb = back.map((kind) => t(EDGE_META[kind].verbKey)).join(", ");
    parts.push(t("impactWritesBack", { verb }));
  }
  return parts.join(" · ");
}

/** What a neighbour's second line says: its trigger, or the site a list is on. */
function secondLine(
  member: RoleMember,
  model: GraphModel,
  t: Translate,
  locale: string,
): { condition: string } | { sublabel: string } | null {
  if (member.node.type === "flow")
    return triggerHint(member.conditions, member.refiredBy, t, locale);
  const site = siteLabel(model, member.node);
  return site === undefined ? null : { sublabel: site };
}

/** The layout's height for a plain neighbour: lower when it has only its name to show. */
export function memberHeight(model: GraphModel, t: Translate, locale: string) {
  return (member: RoleMember): number =>
    secondLine(member, model, t, locale) ? FOCUS.node.height : ONE_LINE;
}

function flags(node: GraphNode, model: GraphModel) {
  const severity = markerSeverity(model, node.id);
  return {
    ...(severity && { severity }),
    ...(node.state === "disabled" && { state: "dormant" as const }),
  };
}

function rowData(member: RoleMember, selected: string | null): NodeRowData {
  const [verb] = member.kinds;
  return {
    id: member.node.id,
    label: member.node.label,
    type: member.node.type,
    ...(verb && { verb }),
    ...(member.node.id === selected && { selected: true }),
    ...(member.node.state === "disabled" && { dormant: true }),
  };
}

function centreData(input: FocusCanvasInput): EntityNodeData {
  const { scene, model, t, selected } = input;
  const node = scene.centre;
  const solutions = solutionsOf(node).length;
  const site = scene.frame ? undefined : siteLabel(model, node);
  const sublabel = solutions > 1 ? t("impactInSolutions", { count: solutions }) : site;
  return {
    type: node.type,
    label: nodeLabel(node, t),
    ...(sublabel !== undefined && { sublabel }),
    ...(solutions > 1 && { shared: true }),
    ...(selected === null && { selected: true }),
    ...flags(node, model),
  };
}

/** The centre in its site, the neighbours, solution cards with rows, captions over each role. */
export function focusNodes(input: FocusCanvasInput): CanvasNode[] {
  const { layout, scene, model, t, locale, selected } = input;
  const nodes = layout.nodes.flatMap((placed): CanvasNode[] => {
    if (scene.rowOf.has(placed.id)) return [];
    const base = placement(placed);
    if (placed.id === scene.frame?.id) {
      const caption = scene.frame.label;
      return [{ ...base, type: "section", data: { caption, type: "site", variant: "site" } }];
    }
    if (placed.id === scene.centre.id)
      return [{ ...base, type: "entity", data: centreData(input) }];
    const group = scene.groups.get(placed.id);
    if (group) {
      const { expanded } = group;
      return [
        {
          ...base,
          type: "solutionGroup",
          data: {
            title: group.solution || t("uiNoSolutionGroup"),
            detail: t("countFlows", { count: group.members.length }),
            rows: expanded ? group.members.map((member) => rowData(member, selected)) : [],
            expanded,
          },
        },
      ];
    }
    const member = scene.members.get(placed.id);
    if (!member) return [];
    const data = {
      type: member.node.type,
      label: nodeLabel(member.node, t),
      ...secondLine(member, model, t, locale),
      ...(member.node.id === selected && { selected: true }),
      ...flags(member.node, model),
    };
    return [{ ...base, type: "entity", data }];
  });

  const captions = layout.captions.flatMap((placed): CanvasNode[] => {
    const entry = scene.roles.get(placed.id);
    if (!entry) return [];
    const data = { caption: t(ROLE_KEYS[entry.role]), detail: captionDetail(entry, t) };
    return [{ ...placement(placed), type: "section", data: { ...data, variant: "bucket" } }];
  });
  return [...captions, ...nodes];
}

/** The routed edges, the selection's standing out, and a "×n" badge on every bundle's trunk. */
export function focusEdges(input: FocusCanvasInput): CanvasEdge[] {
  const { layout, scene, selected } = input;
  const byId = new Map(scene.edges.map((edge) => [edge.id, edge]));
  const end = (id: string): string => scene.rowOf.get(id) ?? id;

  const edges = layout.edges.flatMap((routed): CanvasEdge[] => {
    const edge = byId.get(routed.id);
    if (!edge) return [];
    const isHot = selected !== null && (edge.from === selected || edge.to === selected);
    const count = routed.count ?? 1;
    return [
      {
        id: routed.id,
        source: end(routed.from),
        target: end(routed.to),
        type: "relation",
        data: {
          style: edge.style,
          path: routed.path,
          ...(count > 1 && { count }),
          ...(count > 1 && routed.labelAt && { labelAt: routed.labelAt }),
          ...(isHot && { highlighted: true }),
        },
      },
    ];
  });

  // A badge only: the trunk itself is drawn by its member edges.
  const badges = layout.bundles.flatMap((bundle): CanvasEdge[] => {
    const first = byId.get(bundle.edges[0] ?? "");
    if (!first || bundle.count < 2) return [];
    return [
      {
        id: `bundle:${bundle.id}`,
        source: end(first.from),
        target: end(first.to),
        type: "relation",
        data: { style: first.style, path: "", count: bundle.count, labelAt: bundle.labelAt },
      },
    ];
  });
  return [...edges, ...badges];
}
