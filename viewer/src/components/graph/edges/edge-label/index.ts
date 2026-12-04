import { cva } from "class-variance-authority";

export { default as EdgeLabel } from "./EdgeLabel.vue";

/** The pill on an edge: a count ("×8", "4") or a short word. Above the edges and the nodes. */
export const edgeLabelVariants = cva(
  "pointer-events-auto absolute top-0 left-0 z-3 rounded-full border bg-background px-[5px] text-caption-xs leading-[15px] font-semibold whitespace-nowrap text-muted-foreground tabular-nums",
  {
    variants: {
      highlighted: { true: "border-foreground text-foreground" },
      dimmed: { true: "opacity-30" },
    },
  },
);
