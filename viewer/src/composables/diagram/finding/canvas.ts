import type { GraphNode } from "@shared/types";

import type { EntityNodeData, EntityState, CanvasNode } from "@/components/graph/nodes";
import type { FindingScene, SceneLayout, SceneEdge } from "@/lib/layout/finding";
import type { CanvasEdge } from "@/components/graph/edges";
import type { GraphModel, Finding } from "@/lib/graph";
import type { Translate } from "@/composables/useT";

import { isUnresolved, siteLabel } from "@/lib/graph";
import { EDGE_META } from "@/lib/meta";

import { placement } from "../shared";

export interface FindingCanvasInput {
  model: GraphModel;
  finding: Finding;
  scene: FindingScene;
  layout: SceneLayout;
  t: Translate;
}

function stateOf(node: GraphNode): EntityState {
  if (isUnresolved(node)) return "unresolved";
  return node.state === "disabled" ? "dormant" : "default";
}

/** Under the name: a list's site, the trigger condition of the flow in the middle, a solution. */
function secondLine(
  node: GraphNode,
  { model, finding, scene, t }: FindingCanvasInput,
): Pick<EntityNodeData, "condition" | "sublabel"> {
  if (node.type === "list") {
    return { sublabel: siteLabel(model, node) };
  }
  if (node.id !== scene.centre) return { sublabel: node.solutionName ?? undefined };
  const [condition] = node.trigger?.conditions ?? [];
  if (condition) return { condition };
  if (finding.kind === "unguardedSelfTrigger") return { sublabel: t("findingsNoCondition") };
  return { sublabel: node.solutionName ?? undefined };
}

/** The finding's node and its neighbours; the nodes the finding names stand selected. */
export function findingNodes(input: FindingCanvasInput): CanvasNode[] {
  const { model, finding, scene, layout } = input;
  return layout.nodes.flatMap((placed): CanvasNode[] => {
    const node = model.nodes.get(placed.id);
    if (!node) return [];
    const data: EntityNodeData = {
      type: node.type,
      label: node.label,
      ...secondLine(node, input),
      state: stateOf(node),
      severity: placed.id === scene.centre ? finding.severity : undefined,
      selected: finding.nodes.includes(placed.id),
    };
    return [{ ...placement(placed), type: "entity", data }];
  });
}

/** "triggert", "ändert · liest"; a loop adds the action that writes back. */
function labelOf(edge: SceneEdge, t: Translate): string {
  const verbs = edge.kinds.map((kind) => t(EDGE_META[kind].verbKey));
  const [action] = edge.loop ? edge.actions : [];
  return [...verbs, action].filter(Boolean).join(" · ");
}

/** The routed edges; the ones between the nodes the finding names stand out. */
export function findingEdges({ scene, layout, t }: FindingCanvasInput): CanvasEdge[] {
  const byId = new Map(scene.edges.map((edge) => [edge.id, edge]));
  return layout.edges.flatMap((routed): CanvasEdge[] => {
    const edge = byId.get(routed.id);
    if (!edge) return [];
    return [
      {
        id: routed.id,
        source: routed.from,
        target: routed.to,
        type: "relation",
        data: {
          style: EDGE_META[edge.kinds[0] ?? "other"].style,
          path: routed.path,
          labelAt: routed.labelAt,
          // Only where the layout found room for it; elsewhere the stroke says it.
          label: routed.labelAt ? labelOf(edge, t) : undefined,
          highlighted: edge.involved,
        },
      },
    ];
  });
}
