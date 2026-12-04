import type { Point, Rect } from "../geometry";
import type { RoutedEdge } from "../types";

/** A column's horizontal extent. Columns are given left to right and do not overlap. */
export interface Span {
  x: number;
  width: number;
}

/** Where an edge can end: a node, a group's header, a row inside a group. */
export interface RouteAnchor {
  id: string;
  /** Index into `RouteInput.columns`. */
  column: number;
  rect: Rect;
}

export interface EdgeInput {
  id: string;
  from: string;
  to: string;
  /**
   * Edges with the same key bundle where they share an end: one port, one trunk. Usually the
   * edge style, so a delete never merges into a write.
   */
  key?: string;
  /** How many relations this edge stands for when it aggregates several; labelled above 1. */
  count?: number;
}

export interface RouteInput {
  columns: readonly Span[];
  anchors: readonly RouteAnchor[];
  /** What a detour around columns must not cross; the anchors' rects when absent. */
  obstacles?: readonly Rect[];
  edges: readonly EdgeInput[];
}

/** Edges that leave or enter one node at the same port and share a trunk until they split. */
export interface EdgeBundle {
  id: string;
  /** Member edge ids, in input order. */
  edges: string[];
  /** The sum of the members' counts. */
  count: number;
  /** On the shared stub next to that node, where a "×n" badge goes. */
  labelAt: Point;
}

export interface RouteResult {
  edges: RoutedEdge[];
  /** Only ports shared by two or more edges. */
  bundles: EdgeBundle[];
  /** Around every route, detours included. */
  bounds: Rect;
}
