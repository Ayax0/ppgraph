import type { NodeType } from "@shared/types";

import type { SectionNodeData, CanvasNode } from "@/components/graph/nodes";
import type { ZoomLevel } from "@/composables/useSemanticZoom";
import type { CanvasEdge } from "@/components/graph/edges";
import type { GraphModel, Overview } from "@/lib/graph";
import type { Translate } from "@/composables/useT";
import type { Layout } from "@/lib/layout/types";
import type { Severity } from "@/lib/meta";

import { isUnresolved, nodeFacts } from "@/lib/graph";
import { attentionOf, SEVERITIES } from "@/lib/meta";
import { HUB_FROM } from "@/components/graph/nodes";

import type { OverviewFrame, OverviewScene, OverviewItem, Highlight } from "./scene";
import type { Placement } from "../shared";

import { markerSeverity, placement, nodeLabel } from "../shared";
import { solutionOfCard, cardId } from "./scene";

export interface OverviewCanvasInput {
  model: GraphModel;
  layout: Layout;
  scene: OverviewScene;
  highlight: Highlight;
  /** Compact outlines the selection's neighbours; detail dims everything else. */
  level: ZoomLevel;
  t: Translate;
}

/** Only the flags that are set, so an unchanged node compares equal across selections. */
function flags(id: string, { highlight, level }: OverviewCanvasInput) {
  const selected = highlight.selected.has(id);
  const related = highlight.related.has(id);
  const isFocused = highlight.selected.size > 0 || highlight.related.size > 0;
  return {
    ...(selected && { selected }),
    ...(related && { related }),
    ...(level === "detail" && isFocused && !selected && !related && { dimmed: true }),
  };
}

function worst(severities: readonly (undefined | Severity)[]): undefined | Severity {
  return SEVERITIES.find((severity) => severities.includes(severity));
}

function frameNode(base: Placement, frame: OverviewFrame, t: Translate): CanvasNode {
  if (frame.kind === "card") {
    const { solution } = frame.card;
    const severity = attentionOf(solution.findings);
    return {
      ...base,
      type: "solutionCard",
      data: {
        title: solution.name || t("uiNoSolutionGroup"),
        objectCount: solution.nodeCount,
        ...(solution.sharedCount > 0 && { sharedCount: solution.sharedCount }),
        ...(severity && { severity, findingCount: solution.findings[severity] }),
      },
    };
  }
  return { ...base, type: "section", data: sectionData(frame, t) };
}

function sectionData(
  frame: Extract<OverviewFrame, { kind: "section" }>,
  t: Translate,
): SectionNodeData {
  switch (frame.section) {
    case "site":
      return { caption: frame.site?.node.label ?? "", type: "site", variant: "site" };
    case "unsited":
      return { caption: t("uiWithoutSite"), type: "list", variant: "site" };
    case "dataverse":
      return { caption: t("uiDataverse"), type: "table", variant: "site" };
    case "sharepoint":
      return { caption: t("graphSectionSharePoint"), type: "site", variant: "site" };
  }
}

const CHIP_TYPES: ReadonlySet<NodeType> = new Set(["table", "list", "site"]);

/** Up to this many cards every list keeps its label at the compact level, not only the hubs. */
const LABEL_ALL_UP_TO = 8;

function itemNode(base: Placement, item: OverviewItem, input: OverviewCanvasInput): CanvasNode {
  const { model, t } = input;
  if (item.kind === "stack") {
    const [first] = item.members;
    return {
      ...base,
      type: "entity",
      data: {
        type: "flow",
        label: t("graphStackTitle", { count: item.members.length }),
        ...(first?.dormant === "disabled" && { state: "dormant" }),
        ...withSeverity(worst(item.members.map(({ node }) => markerSeverity(model, node.id)))),
        ...flags(item.id, input),
      },
    };
  }

  const { node, dormant } = item.instance;
  const severity = withSeverity(markerSeverity(model, node.id));
  if (CHIP_TYPES.has(node.type)) {
    const count = nodeFacts(model, node.id).relations;
    return {
      ...base,
      type: "chip",
      data: {
        type: node.type,
        label: nodeLabel(node, t),
        ...(count >= HUB_FROM && { count }),
        ...(isUnresolved(node) && { unresolved: true }),
        ...(input.scene.cards.length <= LABEL_ALL_UP_TO && { labelled: true }),
        ...severity,
        ...flags(item.instance.id, input),
      },
    };
  }
  return {
    ...base,
    type: "entity",
    data: {
      type: node.type,
      label: node.label,
      ...(dormant === "disabled" && { state: "dormant" }),
      ...severity,
      ...flags(item.instance.id, input),
    },
  };
}

function withSeverity(severity: undefined | Severity): { severity?: Severity } {
  return severity ? { severity } : {};
}

/** The cards, their sections and items, at the compact and the detail level. */
export function overviewNodes(input: OverviewCanvasInput): CanvasNode[] {
  return input.layout.nodes.flatMap((placed) => {
    const base = placement(placed);
    const frame = input.scene.frames.get(placed.id);
    if (frame) return [frameNode(base, frame, input.t)];
    const item = input.scene.items.get(placed.id);
    return item ? [itemNode(base, item, input)] : [];
  });
}

/**
 * The relations, drawn only at the detail level: all of them, or — with a selection — only the
 * selection's, as the mockup's "Nur Kanten der Auswahl" does.
 */
export function overviewEdges(
  layout: Layout,
  scene: OverviewScene,
  highlight: Highlight,
): CanvasEdge[] {
  const byId = new Map(scene.edges.map((edge) => [edge.id, edge]));
  const isFocused = highlight.selected.size > 0;
  return layout.edges.flatMap((routed): CanvasEdge[] => {
    const edge = byId.get(routed.id);
    if (!edge) return [];
    const isHot = highlight.selected.has(edge.from) || highlight.selected.has(edge.to);
    if (isFocused && !isHot) return [];
    const data = { style: edge.style, path: routed.path };
    return [
      {
        id: edge.id,
        source: edge.from,
        target: edge.to,
        type: "relation",
        data: isHot ? { ...data, highlighted: true } : data,
      },
    ];
  });
}

/** The far level's input: one tile per solution in scope, the links between them. */
export function tileInput(
  model: GraphModel,
  overview: Overview,
  scope: string | null,
): { tiles: string[]; links: { a: string; b: string; weight: number }[] } {
  const isIn = (solution: string): boolean => scope === null || solution === scope;
  return {
    tiles: model.solutions.filter(({ id }) => isIn(id)).map(({ id }) => cardId(id)),
    links: overview.links
      .filter(({ a, b }) => isIn(a) && isIn(b))
      .map(({ a, b, weight }) => ({ a: cardId(a), b: cardId(b), weight })),
  };
}

/** The tiles a selected node is drawn in: what the far level marks and counts links for. */
export function selectedTiles(overview: Overview, nodeId: string | null): Set<string> {
  if (nodeId === null) return new Set();
  return new Set((overview.byNode.get(nodeId) ?? []).map(({ solution }) => cardId(solution)));
}

/** One tile per solution with its mix of technologies; links between them carry their count. */
export function tileCanvas(
  model: GraphModel,
  overview: Overview,
  layout: Layout,
  selected: ReadonlySet<string>,
  t: Translate,
): { nodes: CanvasNode[]; edges: CanvasEdge[] } {
  const counts = new Map<string, Partial<Record<NodeType, number>>>();
  for (const { solution, node } of overview.all) {
    const tile = counts.get(solution) ?? {};
    tile[node.type] = (tile[node.type] ?? 0) + 1;
    counts.set(solution, tile);
  }
  const summaries = new Map(model.solutions.map((solution) => [solution.id, solution]));

  const nodes = layout.nodes.flatMap((placed): CanvasNode[] => {
    const id = solutionOfCard(placed.id);
    const summary = id === null ? undefined : summaries.get(id);
    if (!summary) return [];
    const severity = attentionOf(summary.findings);
    return [
      {
        ...placement(placed),
        type: "tile",
        data: {
          title: summary.name || t("uiNoSolutionGroup"),
          objectCount: summary.nodeCount,
          counts: counts.get(summary.id) ?? {},
          ...withSeverity(severity),
          ...(selected.has(placed.id) && { selected: true }),
        },
      },
    ];
  });

  const edges = layout.edges.map((edge): CanvasEdge => ({
    id: edge.id,
    source: edge.from,
    target: edge.to,
    type: "aggregate",
    data: {
      count: edge.count ?? 1,
      path: edge.path,
      ...(edge.labelAt && { labelAt: edge.labelAt }),
      ...((selected.has(edge.from) || selected.has(edge.to)) && { highlighted: true }),
    },
  }));
  return { nodes, edges };
}
