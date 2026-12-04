import type { Viewport } from "@xyflow/vue";

import type { Point, Rect, Size } from "@/lib/layout/geometry";
import type { ZoomLevel } from "@/composables/useSemanticZoom";
import type { Layout } from "@/lib/layout/types";

import { DETAIL_FROM, FAR_BELOW, zoomLevel } from "@/composables/useSemanticZoom";
import { MAX_ZOOM, MIN_ZOOM } from "@/components/graph/graph-canvas";
import { bounds, centre } from "@/lib/layout/geometry";

/** Room kept free around a fitted diagram, in screen pixels. */
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** The rects of a layout's top-level nodes (cards or tiles), by id. */
export function topRects(layout: Layout): Map<string, Rect> {
  return new Map(
    layout.nodes.flatMap((node) => (node.parent === undefined ? [[node.id, node.rect]] : [])),
  );
}

function distanceTo(rect: Rect, point: Point): number {
  const dx = Math.max(rect.x - point.x, 0, point.x - rect.x - rect.width);
  const dy = Math.max(rect.y - point.y, 0, point.y - rect.y - rect.height);
  return Math.hypot(dx, dy);
}

/**
 * The same place in another layout of the same frames: the point's position inside the frame it
 * is in (or nearest to), carried over to that frame's rect in `to`. Zooming out over a solution's
 * card lands on its tile, zooming into a tile lands on its card.
 */
export function mapPoint(
  from: ReadonlyMap<string, Rect>,
  to: ReadonlyMap<string, Rect>,
  point: Point,
): Point | null {
  let nearest: { id: string; rect: Rect; distance: number } | undefined;
  for (const [id, rect] of from) {
    const distance = distanceTo(rect, point);
    if (to.has(id) && (!nearest || distance < nearest.distance)) nearest = { id, rect, distance };
  }
  const target = nearest && to.get(nearest.id);
  if (!nearest || !target) return null;

  const clamp = (value: number): number => Math.min(1, Math.max(0, value));
  const u = clamp((point.x - nearest.rect.x) / (nearest.rect.width || 1));
  const v = clamp((point.y - nearest.rect.y) / (nearest.rect.height || 1));
  return { x: target.x + u * target.width, y: target.y + v * target.height };
}

/**
 * The viewport that brings `rect` into the free part of the screen (inside the insets, beside the
 * panels floating on the canvas), centred there at the same zoom; null when it is fully in it.
 */
export function revealViewport(
  viewport: Viewport,
  screen: Size,
  insets: Insets,
  rect: Rect,
): Viewport | null {
  const { x, y, zoom } = viewport;
  const left = rect.x * zoom + x;
  const top = rect.y * zoom + y;
  const isInside =
    left >= insets.left &&
    top >= insets.top &&
    left + rect.width * zoom <= screen.width - insets.right &&
    top + rect.height * zoom <= screen.height - insets.bottom;
  return isInside ? null : centredAt(rect, zoom, screen, insets);
}

/**
 * The viewport after swapping one layout for another at the same zoom: what was under `anchor`
 * (screen coordinates) stays under it. When the new layout fits on screen as a whole, it is
 * centred instead — zooming out to the tiles shows all of them.
 */
export function swapViewport(
  viewport: Viewport,
  screen: Size,
  anchor: Point,
  from: ReadonlyMap<string, Rect>,
  to: ReadonlyMap<string, Rect>,
): Viewport {
  const { zoom } = viewport;
  const extent = bounds([...to.values()]);
  if (extent.width * zoom <= screen.width && extent.height * zoom <= screen.height) {
    const middle = centre(extent);
    return { x: screen.width / 2 - middle.x * zoom, y: screen.height / 2 - middle.y * zoom, zoom };
  }
  const world = { x: (anchor.x - viewport.x) / zoom, y: (anchor.y - viewport.y) / zoom };
  const target = mapPoint(from, to, world) ?? centre(extent);
  return { x: anchor.x - target.x * zoom, y: anchor.y - target.y * zoom, zoom };
}

/** `rect` at `zoom`, its middle in the middle of the screen inside `insets`. */
function centredAt(rect: Rect, zoom: number, screen: Size, insets: Insets): Viewport {
  const middle = centre(rect);
  const x = insets.left + (screen.width - insets.left - insets.right) / 2;
  const y = insets.top + (screen.height - insets.top - insets.bottom) / 2;
  return { x: x - middle.x * zoom, y: y - middle.y * zoom, zoom };
}

/** The zoom at which `rect` just fits the screen inside `insets`. */
function fitZoom(rect: Rect, screen: Size, insets: Insets): number {
  const width = (screen.width - insets.left - insets.right) / (rect.width || 1);
  const height = (screen.height - insets.top - insets.bottom) / (rect.height || 1);
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.min(width, height)));
}

/** Fitting the cards may fall this far short of the compact level and still open at it. */
const COMPACT_SNAP = 0.8;
/** Tiles are drawn for the far level: never fitted closer than just below it. */
const TILES_UP_TO = FAR_BELOW * 0.95;

/**
 * Where the overview's "fit" goes, and the layout it shows there. The cards, fitted — unless that
 * falls just short of the compact level (the sample's three columns on a laptop): then at the
 * compact level from the top left, a little cut off rather than all turned into tiles. Further
 * below, the tiles, fitted.
 */
export function overviewFit(
  cards: Rect,
  tiles: Rect,
  screen: Size,
  insets: Insets,
): { viewport: Viewport; level: ZoomLevel } {
  const zoom = fitZoom(cards, screen, insets);
  if (zoom >= FAR_BELOW) {
    return { viewport: centredAt(cards, zoom, screen, insets), level: zoomLevel(zoom) };
  }
  if (zoom >= FAR_BELOW * COMPACT_SNAP) {
    const viewport = {
      x: insets.left - cards.x * FAR_BELOW,
      y: insets.top - cards.y * FAR_BELOW,
      zoom: FAR_BELOW,
    };
    return { viewport, level: zoomLevel(FAR_BELOW) };
  }
  const tileZoom = Math.min(TILES_UP_TO, fitZoom(tiles, screen, insets));
  return { viewport: centredAt(tiles, tileZoom, screen, insets), level: "far" };
}

/**
 * A focus view's fit: the whole diagram when it can be read that way (never above 100 %), else at
 * the detail threshold from its left edge — the stages further right are a pan away.
 */
export function readableFit(rect: Rect, screen: Size, insets: Insets): Viewport {
  const zoom = Math.min(1, fitZoom(rect, screen, insets));
  if (zoom >= DETAIL_FROM) return centredAt(rect, zoom, screen, insets);
  const height = screen.height - insets.top - insets.bottom;
  const fitsHeight = rect.height * DETAIL_FROM <= height;
  const y = fitsHeight
    ? insets.top + height / 2 - (rect.y + rect.height / 2) * DETAIL_FROM
    : insets.top - rect.y * DETAIL_FROM;
  return { x: insets.left - rect.x * DETAIL_FROM, y, zoom: DETAIL_FROM };
}
