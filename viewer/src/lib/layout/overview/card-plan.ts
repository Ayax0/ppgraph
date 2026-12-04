import type { Rect, Size } from "../geometry";

import { OVERVIEW } from "./constants";

const { card: CARD, slot: SLOT, section: SECTION, chip: CHIP } = OVERVIEW;

/** One solution's card. Ids are the caller's; item ids must be unique across all cards. */
export interface CardInput {
  id: string;
  apps: readonly string[];
  flows: readonly string[];
  sections: readonly SectionInput[];
}

/** A site (or the Dataverse block) with its lists or tables, shown as chips. */
export interface SectionInput {
  id: string;
  items: readonly string[];
}

/** Every card is one full slot row wide. */
export const CARD_WIDTH =
  2 * CARD.paddingX + SLOT.perRow * SLOT.width + (SLOT.perRow - 1) * SLOT.columnGap;
const SECTION_WIDTH = CARD_WIDTH - 2 * SECTION.inset;
export const CHIP_WIDTH = (SECTION_WIDTH - 2 * SECTION.paddingX - CHIP.columnGap) / 2;

/** An app or flow. Bands are the free horizontal lines above and below its row. */
export interface SlotItem {
  kind: "slot";
  id: string;
  rect: Rect;
  row: number;
  column: number;
  bandAbove: number;
  bandBelow: number;
}

/** A list or table in a section. */
export interface ChipItem {
  kind: "chip";
  id: string;
  rect: Rect;
  section: number;
  row: number;
  column: number;
}

export type CardItem = ChipItem | SlotItem;

/** One card measured on its own; every rect relative to the card's top-left corner. */
export interface CardPlan {
  id: string;
  size: Size;
  sections: { id: string; rect: Rect }[];
  items: CardItem[];
}

type Block =
  { kind: "flows" | "apps"; ids: readonly string[] } | { kind: "section"; section: SectionInput };

function chunks<T>(list: readonly T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < list.length; i += size) result.push(list.slice(i, i + size));
  return result;
}

function gapBetween(previous: Block["kind"] | "header", next: Block["kind"]): number {
  if (previous === "header") return CARD.headerGap;
  if (previous !== next) return CARD.blockGap;
  return next === "section" ? SECTION.gap : SLOT.rowGap;
}

/** Below the last block. Edges reach a slot row through the band below it, so that keeps a full gap. */
function endGap(kind: Block["kind"] | undefined): number {
  return kind === "apps" || kind === "flows" ? CARD.blockGap : CARD.paddingBottom;
}

function blockHeight(block: Block): number {
  if (block.kind !== "section") return SLOT.height;
  const rows = Math.ceil(block.section.items.length / 2);
  const chips = rows * CHIP.height + Math.max(rows - 1, 0) * CHIP.rowGap;
  return SECTION.caption + chips + SECTION.paddingBottom;
}

/** The left edge of a slot column; the gutter beside it is half a gap away. */
export function slotX(column: number): number {
  return CARD.paddingX + column * (SLOT.width + SLOT.columnGap);
}

export function chipX(column: number): number {
  return SECTION.inset + SECTION.paddingX + column * (CHIP_WIDTH + CHIP.columnGap);
}

/**
 * Header, app rows, flow rows, then the sections, stacked top to bottom. Slots wrap after
 * `perRow`; chips fill two columns row by row. The card is as tall as what it holds.
 */
export function planCard(card: CardInput): CardPlan {
  const blocks: Block[] = [
    ...chunks(card.apps, SLOT.perRow).map((ids) => ({ kind: "apps" as const, ids })),
    ...chunks(card.flows, SLOT.perRow).map((ids) => ({ kind: "flows" as const, ids })),
    ...card.sections.map((section) => ({ kind: "section" as const, section })),
  ];
  const plan: CardPlan = {
    id: card.id,
    size: { width: CARD_WIDTH, height: 0 },
    sections: [],
    items: [],
  };
  let bottom = CARD.paddingTop + CARD.header;
  let row = 0;

  for (const [i, block] of blocks.entries()) {
    const gapAbove = gapBetween(blocks[i - 1]?.kind ?? "header", block.kind);
    const next = blocks[i + 1];
    const gapBelow = next ? gapBetween(block.kind, next.kind) : endGap(block.kind);
    const top = bottom + gapAbove;
    bottom = top + blockHeight(block);

    if (block.kind === "section") {
      placeSection(plan, block.section, top);
      continue;
    }
    for (const [column, id] of block.ids.entries()) {
      plan.items.push({
        kind: "slot",
        id,
        rect: { x: slotX(column), y: top, width: SLOT.width, height: SLOT.height },
        row,
        column,
        bandAbove: top - gapAbove / 2,
        bandBelow: bottom + gapBelow / 2,
      });
    }
    row++;
  }

  plan.size.height = bottom + endGap(blocks.at(-1)?.kind);
  return plan;
}

function placeSection(plan: CardPlan, section: SectionInput, top: number): void {
  const index = plan.sections.length;
  const height = blockHeight({ kind: "section", section });
  plan.sections.push({
    id: section.id,
    rect: { x: SECTION.inset, y: top, width: SECTION_WIDTH, height },
  });
  for (const [i, id] of section.items.entries()) {
    const row = Math.floor(i / 2);
    const column = i % 2;
    const y = top + SECTION.caption + row * (CHIP.height + CHIP.rowGap);
    plan.items.push({
      kind: "chip",
      id,
      rect: { x: chipX(column), y, width: CHIP_WIDTH, height: CHIP.height },
      section: index,
      row,
      column,
    });
  }
}
