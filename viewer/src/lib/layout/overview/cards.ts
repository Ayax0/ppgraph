import type { CardInput, CardPlan } from "./card-plan";
import type { PlacedNode, Layout } from "../types";
import type { Point, Rect } from "../geometry";
import type { EdgeInput } from "./card-edges";

import { CARD_WIDTH, planCard } from "./card-plan";
import { roundedPath, bounds } from "../geometry";
import { routeCardEdges } from "./card-edges";
import { packColumns } from "./masonry";
import { OVERVIEW } from "./constants";

export interface CardsInput {
  cards: readonly CardInput[];
  /** Edges between items, routed for the detail level. */
  edges?: readonly EdgeInput[];
  /** Width / height of the viewport; the cards are packed towards it. */
  aspect: number;
}

function relativeTo(rect: Rect, origin: Point): Rect {
  return { ...rect, x: rect.x - origin.x, y: rect.y - origin.y };
}

/**
 * Parents come before their children: card, its apps and flows, then each section followed by
 * its chips. Apps, flows and sections are relative to the card, chips to their section.
 */
function cardNodes(plan: CardPlan, at: Point): PlacedNode[] {
  const nodes: PlacedNode[] = [{ id: plan.id, rect: { ...at, ...plan.size } }];
  for (const item of plan.items) {
    if (item.kind === "slot") nodes.push({ id: item.id, rect: item.rect, parent: plan.id });
  }
  for (const [index, section] of plan.sections.entries()) {
    nodes.push({ id: section.id, rect: section.rect, parent: plan.id });
    for (const item of plan.items) {
      if (item.kind !== "chip" || item.section !== index) continue;
      nodes.push({ id: item.id, rect: relativeTo(item.rect, section.rect), parent: section.id });
    }
  }
  return nodes;
}

const pointRect = (p: Point): Rect => ({ ...p, width: 0, height: 0 });

/**
 * The compact and detail level of the overview: one card per solution, packed as masonry towards
 * the viewport's aspect ratio, with the edges between items routed. Both levels render this same
 * layout, so nothing moves when the zoom crosses from one to the other.
 */
export function layoutCards({ cards, edges = [], aspect }: CardsInput): Layout {
  const packing = packColumns(cards.map(planCard), {
    height: (plan) => plan.size.height,
    width: CARD_WIDTH,
    gap: OVERVIEW.card.gap,
    aspect,
  });
  const routes = routeCardEdges(packing.placed, edges);
  const cardRects = packing.placed.map(({ box, x, y }) => ({ x, y, ...box.size }));

  return {
    nodes: packing.placed.flatMap(({ box, x, y }) => cardNodes(box, { x, y })),
    edges: routes.map(({ edge, points }) => ({
      id: edge.id,
      from: edge.from,
      to: edge.to,
      path: roundedPath(points, OVERVIEW.edge.radius),
    })),
    bounds: bounds([...cardRects, ...routes.flatMap((route) => route.points.map(pointRect))]),
  };
}
