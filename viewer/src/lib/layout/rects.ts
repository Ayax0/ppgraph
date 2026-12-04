import type { PlacedNode } from "./types";
import type { Rect } from "./geometry";

/** Every node's rect in absolute coordinates, its parents' offsets added up, in any order. */
export function absoluteRects(nodes: readonly PlacedNode[]): Map<string, Rect> {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const result = new Map<string, Rect>();
  const resolve = (node: PlacedNode): Rect => {
    const known = result.get(node.id);
    if (known) return known;
    const parent = node.parent === undefined ? undefined : byId.get(node.parent);
    const origin = parent ? resolve(parent) : { x: 0, y: 0 };
    const rect = { ...node.rect, x: node.rect.x + origin.x, y: node.rect.y + origin.y };
    result.set(node.id, rect);
    return rect;
  };
  for (const node of nodes) resolve(node);
  return result;
}
