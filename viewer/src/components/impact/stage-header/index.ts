import { cva } from "class-variance-authority";

export { default as StageHeader } from "./StageHeader.vue";

/** One column of the cascade, as its header names it. */
export interface StageColumn {
  /** Left edge and width in diagram coordinates (the layout's `columns`). */
  x: number;
  width: number;
  label: string;
  /** A flow stage ("Stufe 1 · 10 Flows"); the columns between them are muted. */
  isStage: boolean;
  /** Its name on the button that pans to it ("Stufe 3"). */
  short: string;
}

// A block with the bar's line height, not a flex box: only a block draws `truncate`'s ellipsis.
export const stageLabelVariants = cva("absolute top-0 h-full truncate leading-7", {
  variants: {
    stage: { true: "font-semibold text-foreground", false: "text-muted-foreground" },
  },
});
