import type { EdgeBundle, EdgeInput } from "../route";
import type { PlacedItem, Measured } from "./items";
import type { PlacedNode, Layout } from "../types";
import type { FlowNode, FlowItem } from "./types";
import type { Rect } from "../geometry";

import { resolveEdges, placeItem, ownersOf, measure } from "./items";
import { routeEdges } from "../route";
import { bounds } from "../geometry";

/** Sizes and gaps of the dependencies view, measured from the mockup at 100 %. */
export const FOCUS = {
  node: { width: 168, height: 44 },
  /** A solution with its flows; collapsed it shows only its header. */
  group: { width: 246 },
  /** Between the sides and the centre; the trunks run in it. */
  gutter: 96,
  /** Between two items of one section. */
  gap: 12,
  /** A section's caption line, and the air under it. */
  caption: 16,
  captionGap: 10,
  /** Between the last item of a section and the next caption. */
  sectionGap: 28,
  /** Around the centre when it is framed by its site; the site's name sits in the top padding. */
  frame: { padX: 11, padTop: 29, padBottom: 11 },
} as const;

/** A captioned block on one side: the writers of one kind, a role bucket ("Wird gestartet"). */
export interface FocusSection {
  id: string;
  items: readonly FlowItem[];
}

export interface FocusInput {
  centre: FlowNode;
  /** Id of a frame drawn around the centre (its site); left out when absent. */
  frame?: string;
  /** Top to bottom; usually the writers, grouped by solution. */
  left: readonly FocusSection[];
  /** Top to bottom; usually the role buckets. */
  right: readonly FocusSection[];
  edges: readonly EdgeInput[];
}

export interface FocusLayout extends Layout {
  /** Edges sharing a port (the writers into the centre); a "×count" badge marks the trunk. */
  bundles: EdgeBundle[];
  /** Where each non-empty section's caption goes, keyed by the section id. */
  captions: PlacedNode[];
}

const DEFAULTS = { node: FOCUS.node, groupWidth: FOCUS.group.width, preview: 0 };

interface MeasuredSection {
  id: string;
  items: Measured[];
}

function measureSections(sections: readonly FocusSection[]): MeasuredSection[] {
  return sections
    .filter((section) => section.items.length)
    .map((section) => ({
      id: section.id,
      items: section.items.map((item) => measure(item, DEFAULTS)),
    }));
}

function sideHeight(sections: readonly MeasuredSection[]): number {
  let height = Math.max(0, sections.length - 1) * FOCUS.sectionGap;
  for (const { items } of sections) {
    height += FOCUS.caption + FOCUS.captionGap;
    height += items.reduce((sum, item) => sum + item.height, 0);
    height += (items.length - 1) * FOCUS.gap;
  }
  return height;
}

const sideWidth = (sections: readonly MeasuredSection[]): number =>
  Math.max(0, ...sections.flatMap(({ items }) => items.map((item) => item.width)));

/** One side's sections stacked top to bottom, centred on `middle`. */
function placeSide(
  sections: readonly MeasuredSection[],
  x: number,
  middle: number,
  column: number,
) {
  const width = sideWidth(sections);
  const captions: PlacedNode[] = [];
  const items: PlacedItem[] = [];
  let y = middle - sideHeight(sections) / 2;
  for (const [i, section] of sections.entries()) {
    if (i) y += FOCUS.sectionGap;
    captions.push({ id: section.id, rect: { x, y, width, height: FOCUS.caption } });
    y += FOCUS.caption + FOCUS.captionGap;
    for (const [j, item] of section.items.entries()) {
      if (j) y += FOCUS.gap;
      items.push(placeItem(item, { x, y }, column));
      y += item.height;
    }
  }
  return { captions, items };
}

/**
 * The dependencies view: the centre node in the middle, the left sections (writers by solution)
 * and the right ones (role buckets) stacked and centred on it, edges routed through the two
 * gutters. Edges into the centre that share a port form a bundle carrying their total count.
 */
export function layoutFocus(input: FocusInput): FocusLayout {
  const left = measureSections(input.left);
  const right = measureSections(input.right);
  const centre = measure(input.centre, DEFAULTS);
  const sides = [...left, ...right].flatMap((section) => section.items);
  const owners = ownersOf([centre, ...sides]);

  const leftWidth = sideWidth(left);
  const centreX = leftWidth + FOCUS.gutter;
  const rightX = centreX + centre.width + FOCUS.gutter;
  const middle = centre.height / 2;

  const core = placeItem(centre, { x: centreX, y: 0 }, 1);
  const leftSide = placeSide(left, 0, middle, 0);
  const rightSide = placeSide(right, rightX, middle, 2);
  const items = [...leftSide.items, core, ...rightSide.items];

  const { padX, padTop, padBottom } = FOCUS.frame;
  const frame: PlacedNode[] = input.frame
    ? [
        {
          id: input.frame,
          rect: {
            x: centreX - padX,
            y: -padTop,
            width: centre.width + 2 * padX,
            height: centre.height + padTop + padBottom,
          },
        },
      ]
    : [];

  const boxes = [...items.map((item) => item.box), ...frame.map((node) => node.rect)];
  const route = routeEdges({
    columns: [
      { x: 0, width: leftWidth },
      { x: centreX, width: centre.width },
      { x: rightX, width: sideWidth(right) },
    ],
    anchors: items.flatMap((item) => item.anchors),
    obstacles: boxes,
    edges: resolveEdges(input.edges, owners),
  });

  const captions = [...leftSide.captions, ...rightSide.captions];
  const extents: Rect[] = [...boxes, ...captions.map((caption) => caption.rect)];
  if (route.edges.length) extents.push(route.bounds);
  return {
    // The frame first, so it is drawn under the centre.
    nodes: [...frame, ...items.flatMap((item) => item.nodes)],
    edges: route.edges,
    bundles: route.bundles,
    bounds: bounds(extents),
    captions,
  };
}
