export interface Slot {
  height: number;
  /** Where its top would ideally be; a slot without a wish follows the one before it. */
  wanted?: number;
}

interface Pool {
  sum: number;
  weight: number;
  size: number;
}

const level = (pool: Pool): number => pool.sum / pool.weight;

// Small enough not to move anyone, large enough to keep the division defined.
const FOLLOWER = 1e-6;

/**
 * Tops for slots kept in this order, at least `gap` apart, each as close to its wanted top as the
 * order allows (least squares). Pool adjacent violators: shift every slot up by the room the ones
 * above it need, and the constraint becomes "never decreasing" — pool neighbours until it holds.
 */
export function stackTops(slots: readonly Slot[], gap: number): number[] {
  const offsets: number[] = [];
  let offset = 0;
  for (const slot of slots) {
    offsets.push(offset);
    offset += slot.height + gap;
  }

  const pools: Pool[] = [];
  let previous = 0;
  for (const [i, slot] of slots.entries()) {
    const target = slot.wanted === undefined ? previous : slot.wanted - (offsets[i] ?? 0);
    const weight = slot.wanted === undefined ? FOLLOWER : 1;
    previous = target;
    pools.push({ sum: target * weight, weight, size: 1 });
    for (;;) {
      const last = pools.at(-1);
      const before = pools.at(-2);
      if (!last || !before || level(before) <= level(last)) break;
      pools.splice(-2, 2, {
        sum: before.sum + last.sum,
        weight: before.weight + last.weight,
        size: before.size + last.size,
      });
    }
  }

  const tops: number[] = [];
  for (const pool of pools) {
    for (let k = 0; k < pool.size; k++) tops.push(level(pool) + (offsets[tops.length] ?? 0));
  }
  return tops;
}
