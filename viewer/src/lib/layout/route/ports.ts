import type { RouteAnchor } from "./types";
import type { Rect } from "../geometry";

import { ROUTE } from "./constants";

export type Side = "right" | "left";

/** Where the edges of one key leave or enter one side of an anchor; they share it and a trunk. */
export interface Port {
  id: string;
  direction: "out" | "in";
  anchor: RouteAnchor;
  side: Side;
  /** Indices of its edges in the input. */
  edges: number[];
  /** Centres of the far ends; their mean orders the ports along a side. */
  far: number[];
  y: number;
}

export function sideX(rect: Rect, side: Side): number {
  return side === "left" ? rect.x : rect.x + rect.width;
}

export function portOf(
  ports: Map<string, Port>,
  direction: Port["direction"],
  anchor: RouteAnchor,
  side: Side,
  key: string,
): Port {
  const id = `${direction}:${anchor.id}:${side}:${key}`;
  const known = ports.get(id);
  if (known) return known;
  const port: Port = { id, direction, anchor, side, edges: [], far: [], y: 0 };
  ports.set(id, port);
  return port;
}

const mean = (values: readonly number[]): number =>
  values.reduce((sum, value) => sum + value, 0) / (values.length || 1);

/**
 * Spreads the ports on each side of an anchor around its middle, ordered by where their edges
 * go, so edges do not cross right at the node.
 */
export function spreadPorts(ports: Iterable<Port>): void {
  const sides = new Map<string, Port[]>();
  for (const port of ports) {
    const key = `${port.anchor.id}:${port.side}`;
    sides.set(key, [...(sides.get(key) ?? []), port]);
  }

  for (const list of sides.values()) {
    list.sort((a, b) => mean(a.far) - mean(b.far) || (a.edges[0] ?? 0) - (b.edges[0] ?? 0));
    for (const [i, port] of list.entries()) {
      const { y, height } = port.anchor.rect;
      const room = Math.max(0, height - 2 * ROUTE.portInset);
      const step = list.length > 1 ? Math.min(ROUTE.portGap, room / (list.length - 1)) : 0;
      port.y = y + height / 2 + (i - (list.length - 1) / 2) * step;
    }
  }
}
