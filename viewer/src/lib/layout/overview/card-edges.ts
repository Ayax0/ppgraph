import type { CardItem, CardPlan, ChipItem, SlotItem } from "./card-plan";
import type { Point, Rect } from "../geometry";
import type { RoutedEdge } from "../types";
import type { Packed } from "./masonry";

import { CARD_WIDTH, chipX, slotX } from "./card-plan";
import { simplify, centre } from "../geometry";
import { OVERVIEW } from "./constants";

const { card: CARD, slot: SLOT, section: SECTION, chip: CHIP, edge: EDGE } = OVERVIEW;

export type EdgeInput = Pick<RoutedEdge, "from" | "id" | "to">;

export interface Route {
  edge: EdgeInput;
  /** Absolute; a point only where the route turns. */
  points: Point[];
}

/*
 * Free lines inside a card, all relative to it. The rails run down both sides in the margin beside
 * every slot and section frame, so they cross no caption; the slot gutters run between slot columns
 * through every app and flow row; the chip gutter runs between the two chip columns through every
 * section; the bands run above and below every slot row (see SlotItem).
 */
const RAIL = SECTION.inset / 2;
const CHIP_GUTTER = chipX(1) - CHIP.columnGap / 2;

const railX = (column: number): number => (column === 0 ? RAIL : CARD_WIDTH - RAIL);
const slotGutterX = (column: number): number => slotX(column) - SLOT.columnGap / 2;

const right = (rect: Rect): number => rect.x + rect.width;
const bottom = (rect: Rect): number => rect.y + rect.height;
const outerX = (chip: ChipItem): number => (chip.column === 0 ? chip.rect.x : right(chip.rect));
const innerX = (chip: ChipItem): number => (chip.column === 0 ? right(chip.rect) : chip.rect.x);

/**
 * Between two apps or flows: straight across the gap to a neighbour in the row, otherwise out of
 * the bottom (or top) into the band, along the band to the gutter beside the target's column, down
 * (or up) the gutter to the target's band, into the target. Neighbouring rows share a band, which
 * collapses the route into one sideways run.
 */
function slotToSlot(a: SlotItem, b: SlotItem): Point[] {
  const ca = centre(a.rect);
  const cb = centre(b.rect);
  if (a.row === b.row && Math.abs(a.column - b.column) === 1) {
    const rightwards = b.column > a.column;
    return [
      { x: rightwards ? right(a.rect) : a.rect.x, y: ca.y },
      { x: rightwards ? b.rect.x : right(b.rect), y: cb.y },
    ];
  }
  if (a.row === b.row) {
    return [
      { x: ca.x, y: bottom(a.rect) },
      { x: ca.x, y: a.bandBelow },
      { x: cb.x, y: a.bandBelow },
      { x: cb.x, y: bottom(b.rect) },
    ];
  }
  const down = b.row > a.row;
  const leave = down ? a.bandBelow : a.bandAbove;
  const arrive = down ? b.bandAbove : b.bandBelow;
  const gutter = slotGutterX(b.column < a.column ? b.column + 1 : b.column);
  return [
    { x: ca.x, y: down ? bottom(a.rect) : a.rect.y },
    { x: ca.x, y: leave },
    { x: gutter, y: leave },
    { x: gutter, y: arrive },
    { x: cb.x, y: arrive },
    { x: cb.x, y: down ? b.rect.y : bottom(b.rect) },
  ];
}

/** Out of the bottom into the band, sideways to the rail on the chip's side, down, into its outer side. */
function slotToChip(a: SlotItem, b: ChipItem): Point[] {
  const ca = centre(a.rect);
  const cb = centre(b.rect);
  const rail = railX(b.column);
  return [
    { x: ca.x, y: bottom(a.rect) },
    { x: ca.x, y: a.bandBelow },
    { x: rail, y: a.bandBelow },
    { x: rail, y: cb.y },
    { x: outerX(b), y: cb.y },
  ];
}

/**
 * Chips in different columns meet in the chip gutter, inner side to inner side; in one column they
 * stack straight when neighbours, and otherwise run along their side's rail.
 */
function chipToChip(a: ChipItem, b: ChipItem): Point[] {
  const ca = centre(a.rect);
  const cb = centre(b.rect);
  if (a.column !== b.column) {
    return [
      { x: innerX(a), y: ca.y },
      { x: CHIP_GUTTER, y: ca.y },
      { x: CHIP_GUTTER, y: cb.y },
      { x: innerX(b), y: cb.y },
    ];
  }
  if (a.section === b.section && Math.abs(a.row - b.row) === 1) {
    const down = b.row > a.row;
    return [
      { x: ca.x, y: down ? bottom(a.rect) : a.rect.y },
      { x: cb.x, y: down ? b.rect.y : bottom(b.rect) },
    ];
  }
  const rail = railX(a.column);
  return [
    { x: outerX(a), y: ca.y },
    { x: rail, y: ca.y },
    { x: rail, y: cb.y },
    { x: outerX(b), y: cb.y },
  ];
}

/** Relative to the card. */
function withinCard(a: CardItem, b: CardItem): Point[] {
  if (a.kind === "slot") return b.kind === "slot" ? slotToSlot(a, b) : slotToChip(a, b);
  if (b.kind === "chip") return chipToChip(a, b);
  return slotToChip(b, a).reverse();
}

interface Anchor {
  item: CardItem;
  card: Packed<CardPlan>;
}

type Side = -1 | 1;

/** Chips leave through their own side; apps and flows through the side facing the other card. */
function exitSide(anchor: Anchor, other: Anchor): Side {
  if (anchor.item.kind === "chip") return anchor.item.column === 0 ? -1 : 1;
  if (other.card.column !== anchor.card.column)
    return other.card.column > anchor.card.column ? 1 : -1;
  if (other.item.kind === "chip") return other.item.column === 0 ? -1 : 1;
  return 1;
}

/** The line in the gap beside a card's side. */
function gapX(card: Packed<CardPlan>, side: Side): number {
  return side > 0 ? card.x + CARD_WIDTH + CARD.gap / 2 : card.x - CARD.gap / 2;
}

/** The height at which a route leaves the card: a chip's middle, the band below a slot. */
function exitY({ item, card }: Anchor): number {
  return card.y + (item.kind === "chip" ? centre(item.rect).y : item.bandBelow);
}

/** From the item out of its card into the gap at `x`, absolute. */
function exitPath(anchor: Anchor, side: Side, x: number): Point[] {
  const { item, card } = anchor;
  const y = exitY(anchor);
  if (item.kind === "chip") {
    return [
      { x: card.x + (side < 0 ? item.rect.x : right(item.rect)), y },
      { x, y },
    ];
  }
  const cx = card.x + centre(item.rect).x;
  return [
    { x: cx, y: card.y + bottom(item.rect) },
    { x: cx, y },
    { x, y },
  ];
}

/** How far the outermost lane lies from the middle of a gap. */
const LANE_SPREAD = ((EDGE.lanes - 1) / 2) * EDGE.laneGap;

/**
 * A height at which a route can cross the columns between two gaps: in a gap between two cards
 * of every column on the way, or above or below everything. The one closest to both ends wins.
 * It is free only if every lane at it is, since the route runs at it shifted by its lane.
 */
function crossingY(
  cards: readonly Packed<CardPlan>[],
  between: [number, number],
  ends: [number, number],
): number {
  const lo = Math.min(...between);
  const hi = Math.max(...between);
  const inWay = cards.filter((card) => card.x > lo && card.x + CARD_WIDTH < hi);
  const top = Math.min(...cards.map((card) => card.y)) - CARD.gap / 2;
  const below = Math.max(...cards.map((card) => card.y + card.box.size.height)) + CARD.gap / 2;
  const isFree = (y: number): boolean =>
    inWay.every(
      (card) => y + LANE_SPREAD < card.y || y - LANE_SPREAD > card.y + card.box.size.height,
    );
  const cost = (y: number): number => Math.abs(y - ends[0]) + Math.abs(y - ends[1]);

  let best = top;
  const candidates = [below, ...inWay.map((card) => card.y + card.box.size.height + CARD.gap / 2)];
  for (const y of candidates) {
    if (isFree(y) && cost(y) < cost(best)) best = y;
  }
  return best;
}

/**
 * Out of both cards through their sides into the gaps beside them, and when those are different
 * gaps, across through a free height. `lane` shifts the runs in the gaps so that parallel routes
 * stay apart.
 */
function betweenCards(
  a: Anchor,
  b: Anchor,
  cards: readonly Packed<CardPlan>[],
  lane: number,
): Point[] {
  const sideA = exitSide(a, b);
  const sideB = exitSide(b, a);
  const xA = gapX(a.card, sideA) + lane;
  const xB = gapX(b.card, sideB) + lane;
  const out = exitPath(a, sideA, xA);
  const into = exitPath(b, sideB, xB).reverse();
  if (Math.abs(xA - xB) < 1) return [...out, ...into];

  const y = crossingY(cards, [xA, xB], [exitY(a), exitY(b)]) + lane;
  return [...out, { x: xA, y }, { x: xB, y }, ...into];
}

/**
 * Routes for the detail level. Inside a card every route keeps to the card's free lines, so it
 * never crosses an item; routes running the same way share a line and read as one bundle. Between
 * cards a route runs through the gaps between the masonry columns and crosses a column only between
 * two of its cards (or above or below all of them), so it never crosses a card on the way.
 */
export function routeCardEdges(
  cards: readonly Packed<CardPlan>[],
  edges: readonly EdgeInput[],
): Route[] {
  const anchors = new Map<string, Anchor>();
  for (const card of cards) {
    for (const item of card.box.items) anchors.set(item.id, { item, card });
  }

  const routes: Route[] = [];
  let crossings = 0;
  for (const edge of edges) {
    const a = anchors.get(edge.from);
    const b = anchors.get(edge.to);
    if (!a || !b) throw new Error(`Edge "${edge.id}" does not connect two items of the overview`);
    if (a.card === b.card) {
      const { x, y } = a.card;
      const points = withinCard(a.item, b.item).map((p) => ({ x: p.x + x, y: p.y + y }));
      routes.push({ edge, points: simplify(points) });
      continue;
    }
    const lane = (crossings++ % EDGE.lanes) * EDGE.laneGap - LANE_SPREAD;
    routes.push({ edge, points: simplify(betweenCards(a, b, cards, lane)) });
  }
  return routes;
}
