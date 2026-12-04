/** Routing sizes in world units, measured from the impact and dependencies mockups at 100 %. */
export const ROUTE = {
  /** Corner radius of every bend. */
  radius: 6,
  /** Between two parallel trunks in one gutter. */
  trackGap: 14,
  /**
   * How close a trunk may come to a column. The run into a node must hold a corner, the whole
   * arrowhead and a visible stretch of line (6 + 8 + 10), or the head sits in the bend.
   */
  trackInset: 24,
  /** Trunks whose vertical runs come closer than this would read as one line, so they part. */
  trackClearance: 8,
  /** Between two ports on one side of a node. */
  portGap: 12,
  /** Keeps ports off a node's rounded corners. */
  portInset: 6,
  /** Between a detour and the nodes it passes, and between two detours. */
  bandClearance: 12,
  /** Room for trunks left of the first and right of the last column: three, clear of the nodes. */
  endGutter: 76,
  /** A count badge sits on a trunk only where that run is at least this long. */
  labelSpan: 24,
} as const;
