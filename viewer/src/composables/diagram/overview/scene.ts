import type {
  SolutionCard,
  SectionKind,
  GraphModel,
  Instance,
  Overview,
  Stacked,
} from "@/lib/graph";
import type { CardInput } from "@/lib/layout/overview";

import { STACK_MIN } from "@/lib/graph";

import type { DiagramFilter, DrawnEdge } from "../shared";

import { isKindShown, isNodeShown, mergeEdges } from "../shared";

/** What a slot or chip of the card layout stands for. */
export type OverviewItem =
  | { kind: "stack"; id: string; members: readonly Instance[]; field: string | null }
  | { kind: "instance"; instance: Instance };

/** A frame of the card layout: a solution's card, or a block of lists inside it. */
export type OverviewFrame =
  | { kind: "section"; section: "sharepoint" | SectionKind; site: Instance | null }
  | { kind: "card"; card: SolutionCard };

export interface OverviewScene {
  cards: CardInput[];
  /** Between items, merged per pair and style; ends are item ids. */
  edges: DrawnEdge[];
  items: ReadonlyMap<string, OverviewItem>;
  frames: ReadonlyMap<string, OverviewFrame>;
  /** Instance id → the item it is drawn as: itself, or the stack it is folded into. */
  drawnAs: ReadonlyMap<string, string>;
}

export interface SceneOptions {
  /** Only this solution's card; all when null. */
  scope: string | null;
  filter: DiagramFilter;
  /** Stacks drawn as their members. */
  expanded: ReadonlySet<string>;
}

/** Card ids carry a prefix: the leftovers group's solution id is "", which no node may be. */
export function cardId(solution: string): string {
  return `card:${solution}`;
}

export function solutionOfCard(id: string): string | null {
  return id.startsWith("card:") ? id.slice("card:".length) : null;
}

/**
 * The overview as the card layout takes it: what each card shows once the filter has had its say,
 * stacks folded unless expanded, and the edges between what is left. Both the compact and the
 * detail level draw this one scene.
 */
export function overviewScene(overview: Overview, options: SceneOptions): OverviewScene {
  const items = new Map<string, OverviewItem>();
  const frames = new Map<string, OverviewFrame>();
  const drawnAs = new Map<string, string>();
  const isShown = (instance: Instance): boolean => isNodeShown(options.filter, instance.node);

  const place = (instance: Instance): string => {
    items.set(instance.id, { kind: "instance", instance });
    drawnAs.set(instance.id, instance.id);
    return instance.id;
  };

  const flowIds = (entry: Stacked<Instance>): string[] => {
    if (entry.kind === "single") return isShown(entry.item) ? [place(entry.item)] : [];
    const members = entry.members.filter(isShown);
    if (options.expanded.has(entry.id) || members.length < STACK_MIN) return members.map(place);
    items.set(entry.id, { kind: "stack", id: entry.id, members, field: entry.field });
    for (const member of members) drawnAs.set(member.id, entry.id);
    return [entry.id];
  };

  const cards = overview.cards
    .filter((card) => options.scope === null || card.solution.id === options.scope)
    .map((card): CardInput => {
      const id = cardId(card.solution.id);
      frames.set(id, { kind: "card", card });
      return {
        id,
        apps: card.apps.filter(isShown).map(place),
        flows: card.flows.flatMap(flowIds),
        sections: sectionsOf(card, id, options.filter, frames).map((section) => ({
          id: section.id,
          items: section.items.map(place),
        })),
      };
    });

  return { cards, edges: drawnEdges(overview, options.filter, drawnAs), items, frames, drawnAs };
}

interface ShownSection {
  id: string;
  items: Instance[];
}

/**
 * Lists framed by their site, or — when the filter does not group by site — every site and list of
 * the card in one block, the sites as chips with `contains` edges to their lists.
 */
function sectionsOf(
  card: SolutionCard,
  cardKey: string,
  filter: DiagramFilter,
  frames: Map<string, OverviewFrame>,
): ShownSection[] {
  const isShown = (instance: Instance): boolean => isNodeShown(filter, instance.node);
  const sections: ShownSection[] = [];
  const merged: Instance[] = [];

  for (const section of card.sections) {
    const shown = section.items.filter(isShown);
    if (!shown.length) continue;
    if (!filter.groupBySite && section.kind !== "dataverse") {
      merged.push(...(section.site ? [section.site] : []), ...shown);
      continue;
    }
    frames.set(section.id, { kind: "section", section: section.kind, site: section.site });
    sections.push({ id: section.id, items: shown });
  }

  if (!merged.length) return sections;
  const id = `${cardKey}|sharepoint`;
  frames.set(id, { kind: "section", section: "sharepoint", site: null });
  // SharePoint before Dataverse, as the grouped sections are ordered.
  return [{ id, items: merged }, ...sections];
}

/**
 * The relations between drawn items. `mirrors` are left out (a shared node is recognisable by its
 * name), `contains` unless the sites are chips; ends folded into a stack move to the stack.
 */
function drawnEdges(
  overview: Overview,
  filter: DiagramFilter,
  drawnAs: ReadonlyMap<string, string>,
): DrawnEdge[] {
  const shown = overview.edges.flatMap((edge) => {
    if (edge.kind === "mirrors") return [];
    if (edge.kind === "contains" && filter.groupBySite) return [];
    if (!isKindShown(filter, edge.kind)) return [];
    const from = drawnAs.get(edge.from);
    const to = drawnAs.get(edge.to);
    return from && to ? [{ from, to, kind: edge.kind }] : [];
  });
  return mergeEdges(shown);
}

/** The stacks drawn as their members because a member is the selected node. */
export function stacksHolding(overview: Overview, nodeId: string | null): string[] {
  if (nodeId === null) return [];
  return overview.cards.flatMap((card) =>
    card.flows.flatMap((entry) =>
      entry.kind === "stack" && entry.members.some((member) => member.node.id === nodeId)
        ? [entry.id]
        : [],
    ),
  );
}

/** Item ids: the selected node's drawings, and its neighbours' over the relations shown. */
export interface Highlight {
  selected: ReadonlySet<string>;
  related: ReadonlySet<string>;
}

const NO_HIGHLIGHT: Highlight = { selected: new Set(), related: new Set() };

/**
 * Every drawing of the selected node, and of each node one shown relation away. A shared list is
 * selected in every card at once; a neighbour folded into a stack outlines the stack.
 */
export function overviewHighlight(
  model: GraphModel,
  overview: Overview,
  scene: OverviewScene,
  nodeId: string | null,
  filter: DiagramFilter,
): Highlight {
  if (nodeId === null) return NO_HIGHLIGHT;
  const drawingsOf = (id: string): string[] =>
    (overview.byNode.get(id) ?? []).flatMap((instance) => scene.drawnAs.get(instance.id) ?? []);

  const selected = new Set(drawingsOf(nodeId));
  const related = new Set<string>();
  const edges = [...(model.outgoing.get(nodeId) ?? []), ...(model.incoming.get(nodeId) ?? [])];
  for (const edge of edges) {
    if (!isKindShown(filter, edge.kind)) continue;
    const other = edge.from === nodeId ? edge.to : edge.from;
    for (const id of drawingsOf(other)) if (!selected.has(id)) related.add(id);
  }
  return { selected, related };
}
