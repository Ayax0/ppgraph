/**
 * Every size in the overview, in world units (px at 100 %).
 *
 * Compact and detail share one layout, so each rect has to work at both levels:
 * - Items (apps, flows, chips) are sized for the detail level at 100 %, where their text renders
 *   inside them (the mockup's one-line node is 32 high).
 * - Card chrome (header, section captions) is the mockup's compact card doubled, so it holds the
 *   screen-sized chrome text from 50 % up.
 * - Every gap an edge ends in leaves room for a corner, the arrowhead and a visible run before it
 *   (8 + 8 + 8): edges run in the middle of a gap, so such a gap is at least 48 wide, a straight
 *   edge's gap at least 24.
 * - Far tiles are the mockup's 104 × 92 tile and 20 px gutter as seen at the far threshold (35 %).
 */
export const OVERVIEW = {
  card: {
    /** Beside the slots and chips; the rails run in it (see section.inset). */
    paddingX: 36,
    paddingTop: 20,
    paddingBottom: 16,
    /** Title and meta line. */
    header: 70,
    /** Between the header and the first item row. */
    headerGap: 24,
    /** Between app rows, flow rows and sections as blocks; edges arrive through it from above and below. */
    blockGap: 48,
    /** Between two cards, both ways; edges between cards run in it. */
    gap: 56,
  },
  /** Apps and flows: fixed-width slots, wrapping. */
  slot: {
    width: 172,
    height: 32,
    /** Neighbours in a row connect straight across it. */
    columnGap: 24,
    /** Between two rows of one kind; edges arrive through it from above and below. */
    rowGap: 48,
    perRow: 5,
  },
  section: {
    /**
     * Sections sit this far inside the card's left and right border. The rails run in the middle of
     * it, so an edge into a chip runs from there across the rest of the card's padding (24).
     */
    inset: 24,
    /**
     * Site caption above the chips. At the compact level the caption (12 px, 4 down) and the
     * selected chip's label (16 px, from its slot's top) keep their size on screen while this
     * shrinks with the zoom: from 4 + (12 + 2 px air) / zoom on they do not touch, 44 at the far
     * threshold.
     */
    caption: 48,
    paddingX: 12,
    paddingBottom: 12,
    gap: 16,
  },
  /** Lists and tables, two columns per section. */
  chip: {
    height: 32,
    /** Chips of the two columns meet in its middle. */
    columnGap: 48,
    /** Neighbours in a column connect straight across it. */
    rowGap: 24,
  },
  far: {
    tile: { width: 300, height: 264 },
    gap: 56,
    /** Spacing of edges attached to one tile side. */
    portGap: 46,
    /** Spacing of edges running side by side in one gutter. */
    laneGap: 12,
    radius: 14,
  },
  edge: {
    radius: 8,
    /** Edges between cards take turns in this many lanes, centred in the gap they run in. */
    lanes: 5,
    /** Spacing of those lanes. */
    laneGap: 8,
  },
} as const;
