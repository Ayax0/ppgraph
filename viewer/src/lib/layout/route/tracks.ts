import type { Port, Side } from "./ports";

import { ROUTE } from "./constants";

/** One end of a leg: a horizontal run from the trunk to the column on that side. */
export interface LegEnd {
  y: number;
  toward: Side;
  /** Set where the run ends at a node; unset where it continues as a detour. */
  port?: Port;
}

/** The vertical run of an edge in one gutter, between two horizontal ones. */
export interface Leg {
  /** Gutter `g` lies between column `g` and `g + 1`; -1 is left of the first column. */
  gutter: number;
  ends: [LegEnd, LegEnd];
  /** The trunk it runs on, set by `assignTracks`. */
  x: number;
}

export interface GutterSpan {
  left: number;
  right: number;
}

interface Net {
  legs: Leg[];
  top: number;
  bottom: number;
  /** Input order of its first leg, for stable sorting. */
  order: number;
}

const low = (leg: Leg): number => Math.min(leg.ends[0].y, leg.ends[1].y);
const high = (leg: Leg): number => Math.max(leg.ends[0].y, leg.ends[1].y);

/** Whether a horizontal run at `y` would cut through the leg's vertical run. */
const cuts = (y: number, leg: Leg): boolean => y > low(leg) + 0.5 && y < high(leg) - 0.5;

/** Legs that touch the same port in the same gutter: one net, one trunk. */
function groupNets(legs: readonly Leg[]): Net[] {
  const root = legs.map((_, i) => i);
  const find = (i: number): number => {
    const parent = root[i] ?? i;
    if (parent === i) return i;
    const top = find(parent);
    root[i] = top;
    return top;
  };

  const first = new Map<string, number>();
  for (const [i, leg] of legs.entries()) {
    for (const end of leg.ends) {
      if (!end.port) continue;
      const key = `${leg.gutter}|${end.port.id}`;
      const j = first.get(key);
      if (j === undefined) first.set(key, i);
      else root[find(i)] = find(j);
    }
  }

  const nets = new Map<number, Net>();
  for (const [i, leg] of legs.entries()) {
    const id = find(i);
    const net = nets.get(id);
    if (!net) {
      nets.set(id, { legs: [leg], top: low(leg), bottom: high(leg), order: i });
      continue;
    }
    net.legs.push(leg);
    net.top = Math.min(net.top, low(leg));
    net.bottom = Math.max(net.bottom, high(leg));
  }
  return [...nets.values()];
}

/** Horizontal runs that cross a trunk when `left` runs left of `right`. */
function crossings(left: Net, right: Net): number {
  let count = 0;
  for (const leg of left.legs) {
    for (const end of leg.ends) {
      if (end.toward === "right") count += right.legs.filter((other) => cuts(end.y, other)).length;
    }
  }
  for (const leg of right.legs) {
    for (const end of leg.ends) {
      if (end.toward === "left") count += left.legs.filter((other) => cuts(end.y, other)).length;
    }
  }
  return count;
}

/** Nets whose vertical runs overlap (or nearly) need tracks side by side. */
function clusters(nets: readonly Net[]): Net[][] {
  const sorted = [...nets].sort((a, b) => a.top - b.top || a.order - b.order);
  const result: Net[][] = [];
  let bottom = -Infinity;
  for (const net of sorted) {
    const current = result.at(-1);
    if (current && net.top <= bottom + ROUTE.trackClearance) {
      current.push(net);
      bottom = Math.max(bottom, net.bottom);
      continue;
    }
    result.push([net]);
    bottom = net.bottom;
  }
  return result;
}

function placeCluster(cluster: Net[], span: GutterSpan): void {
  cluster.sort((a, b) => crossings(a, b) - crossings(b, a) || a.order - b.order);
  const middle = (span.left + span.right) / 2;
  const room = Math.max(0, span.right - span.left - 2 * ROUTE.trackInset);
  const step = cluster.length > 1 ? Math.min(ROUTE.trackGap, room / (cluster.length - 1)) : 0;
  for (const [i, net] of cluster.entries()) {
    const x = middle + (i - (cluster.length - 1) / 2) * step;
    for (const leg of net.legs) leg.x = x;
  }
}

/**
 * Gives every leg its trunk. Legs that touch the same port form a net and share one trunk (a
 * bundle splits only where its edges part); nets that overlap vertically get trunks side by side,
 * ordered so their horizontal runs cross as few trunks as possible. Returns each leg's net.
 */
export function assignTracks(
  legs: readonly Leg[],
  gutter: (index: number) => GutterSpan,
): Map<Leg, Leg[]> {
  const nets = groupNets(legs);
  const byGutter = new Map<number, Net[]>();
  for (const net of nets) {
    const index = net.legs[0]?.gutter ?? 0;
    byGutter.set(index, [...(byGutter.get(index) ?? []), net]);
  }

  for (const [index, list] of byGutter) {
    const span = gutter(index);
    // A straight net has no vertical run, so it needs no trunk of its own.
    const isFlat = (net: Net): boolean => net.bottom - net.top <= 0.5;
    for (const net of list.filter(isFlat)) placeCluster([net], span);
    const tall = list.filter((net) => !isFlat(net));
    for (const cluster of clusters(tall)) placeCluster(cluster, span);
  }

  const netOf = new Map<Leg, Leg[]>();
  for (const net of nets) for (const leg of net.legs) netOf.set(leg, net.legs);
  return netOf;
}
