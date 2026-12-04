import type { GraphNode } from "@shared/types";

import type { EntityNodeData, NodeRowData, CanvasNode } from "@/components/graph/nodes";
import type { CascadeTarget, CascadeFlow, CascadeNode, GraphModel } from "@/lib/graph";
import type { CanvasEdge } from "@/components/graph/edges";
import type { CascadeLayout } from "@/lib/layout/flow";
import type { Translate } from "@/composables/useT";

import { solutionsOf, siteLabel } from "@/lib/graph";

import type { CascadeScene } from "./scene";
import type { Placement } from "../shared";

import { markerSeverity, triggerHint, nodeLabel, placement, verbList } from "../shared";

export interface CascadeCanvasInput {
  model: GraphModel;
  scene: CascadeScene;
  layout: CascadeLayout;
  /** Item ids on the selected path, the changed node first. */
  path: ReadonlySet<string>;
  t: Translate;
  locale: string;
}

/** The second line and state of a flow the change starts (or would, under another verb). */
function flowData(item: CascadeFlow, node: GraphNode, input: CascadeCanvasInput) {
  const { t, locale } = input;
  if (item.skipped) {
    const verbs = verbList(item.refiredBy, t, locale);
    return { state: "ghost", sublabel: t("impactStartsOnlyOn", { verbs }) } as const;
  }
  const hint = triggerHint(item.conditions, item.refiredBy, t, locale);
  return { ...hint, ...(node.state === "disabled" && { state: "dormant" as const }) };
}

/** Where the chain stops at a written list, said on its second line. */
function targetData(item: CascadeTarget, node: GraphNode, input: CascadeCanvasInput) {
  const { model, t } = input;
  switch (item.end) {
    case "cycle":
      return { state: "ghost", returns: true } as const;
    case "noTrigger":
      return { state: "end", sublabel: t("uiStartsNothing") } as const;
    case "notRefired":
      return { state: "end", sublabel: t("impactEndNotRefired") } as const;
    case null: {
      const site = siteLabel(model, node);
      return site === undefined ? {} : { sublabel: site };
    }
  }
}

function itemData(item: CascadeNode, node: GraphNode, input: CascadeCanvasInput): EntityNodeData {
  const { model, t, path } = input;
  const base: EntityNodeData = {
    type: node.type,
    label: nodeLabel(node, t),
    ...(path.has(item.id) && { selected: true }),
  };
  const severity = markerSeverity(model, node.id);
  const marked = severity ? { ...base, severity } : base;
  if (item.role === "flow") return { ...marked, ...flowData(item, node, input) };
  if (item.role === "target") return { ...marked, ...targetData(item, node, input) };
  const site = siteLabel(model, node);
  return {
    ...marked,
    ...(site !== undefined && { sublabel: site }),
    ...(solutionsOf(node).length > 1 && { shared: true }),
  };
}

function stackNode(base: Placement, id: string, input: CascadeCanvasInput): CanvasNode[] {
  const { scene, model, t, path } = input;
  const stack = scene.stacks.get(id);
  const shown = scene.rows.get(id) ?? [];
  if (!stack) return [];
  const count = [...scene.rowOf.values()].filter((owner) => owner === id).length;
  const expanded = shown.length >= count;
  const rows = shown.flatMap((rowId): NodeRowData[] => {
    const node = model.nodes.get(scene.items.get(rowId)?.nodeId ?? "");
    if (!node) return [];
    return [
      {
        id: rowId,
        label: node.label,
        type: node.type,
        ...(path.has(rowId) && { selected: true }),
        ...(node.state === "disabled" && { dormant: true }),
      },
    ];
  });
  return [
    {
      ...base,
      type: "stack",
      data: {
        type: "flow",
        title: t("graphStackTitle", { count }),
        ...(stack.field !== null && { subtitle: t("graphStackField", { field: stack.field }) }),
        rows,
        expanded,
        // Folded, it still shows its first rows: the layout made room for them.
        ...(!expanded && rows.length > 0 && { preview: true }),
      },
    },
  ];
}

/** The changed node, the flows and the lists they write, stacks with their rows. */
export function cascadeNodes(input: CascadeCanvasInput): CanvasNode[] {
  const { layout, scene, model } = input;
  return layout.nodes.flatMap((placed): CanvasNode[] => {
    // A stack's rows are drawn by the stack node itself.
    if (scene.rowOf.has(placed.id)) return [];
    const base = placement(placed);
    if (scene.stacks.has(placed.id)) return stackNode(base, placed.id, input);
    const item = scene.items.get(placed.id);
    const node = item && model.nodes.get(item.nodeId);
    if (!item || !node) return [];
    return [{ ...base, type: "entity", data: itemData(item, node, input) }];
  });
}

/** The edges as routed; a bundle counts what it stands for ("×8"), the path stands out. */
export function cascadeEdges(input: CascadeCanvasInput): CanvasEdge[] {
  const { layout, scene, path } = input;
  const styles = new Map(scene.edges.map((edge) => [edge.id, edge.style]));
  return layout.edges.flatMap((routed): CanvasEdge[] => {
    const style = styles.get(routed.id);
    if (!style) return [];
    const isOnPath = path.has(routed.from) && path.has(routed.to);
    const count = routed.count ?? 1;
    return [
      {
        id: routed.id,
        source: scene.rowOf.get(routed.from) ?? routed.from,
        target: scene.rowOf.get(routed.to) ?? routed.to,
        type: "relation",
        data: {
          style,
          path: routed.path,
          ...(count > 1 && { count }),
          ...(count > 1 && routed.labelAt && { labelAt: routed.labelAt }),
          ...(isOnPath && { highlighted: true }),
        },
      },
    ];
  });
}
