import type { Point, Rect } from "./geometry";

/**
 * What every layout returns, whatever it lays out. `composables/diagram` turns it into canvas
 * nodes and edges one to one; the canvas never computes a position or a route itself.
 */
export interface Layout {
  nodes: PlacedNode[];
  edges: RoutedEdge[];
  bounds: Rect;
}

export interface PlacedNode {
  /** The id the layout was given for it. */
  id: string;
  /** Relative to the parent's top-left corner when `parent` is set, absolute otherwise. */
  rect: Rect;
  parent?: string;
}

export interface RoutedEdge {
  id: string;
  from: string;
  to: string;
  /** SVG path in absolute coordinates, ending where the marker goes. */
  path: string;
  /** Where a label or a count sits, if the edge shows one. */
  labelAt?: Point;
  /** How many edges this one stands for (bundles, aggregated links); 1 when absent. */
  count?: number;
}
