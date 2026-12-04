import type { Size } from "../geometry";

export interface PackOptions<T> {
  height: (box: T) => number;
  /** Every box is this wide. */
  width: number;
  gap: number;
  /** Width / height the result should come close to: the viewport's. */
  aspect: number;
}

export interface Packed<T> {
  box: T;
  x: number;
  y: number;
  column: number;
}

export interface Packing<T> {
  placed: Packed<T>[];
  columns: number;
  size: Size;
}

/** How far a size is from an aspect ratio; logarithmic, so twice too wide costs as twice too tall. */
function aspectMismatch(size: Size, aspect: number): number {
  return Math.abs(Math.log(size.width / size.height / aspect));
}

/**
 * Masonry: equally wide boxes go into columns in the order given, each into the shortest column
 * (the leftmost on a tie). Every column count is tried; the one closest to the aspect ratio wins,
 * the fewer columns on a tie.
 */
export function packColumns<T>(boxes: readonly T[], options: PackOptions<T>): Packing<T> {
  let best = pack(boxes, 1, options);
  for (let columns = 2; columns <= boxes.length; columns++) {
    const candidate = pack(boxes, columns, options);
    const better =
      aspectMismatch(candidate.size, options.aspect) < aspectMismatch(best.size, options.aspect);
    if (better) best = candidate;
  }
  return best;
}

function pack<T>(
  boxes: readonly T[],
  columns: number,
  { height, width, gap }: PackOptions<T>,
): Packing<T> {
  const bottoms = Array.from({ length: columns }, () => 0);
  const placed = boxes.map((box) => {
    const y = Math.min(...bottoms);
    const column = bottoms.indexOf(y);
    bottoms[column] = y + height(box) + gap;
    return { box, x: column * (width + gap), y, column };
  });
  return {
    placed,
    columns,
    size: {
      width: columns * width + (columns - 1) * gap,
      height: Math.max(Math.max(...bottoms) - gap, 0),
    },
  };
}
