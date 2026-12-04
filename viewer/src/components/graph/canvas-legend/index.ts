import { cva } from "class-variance-authority";

export { default as LegendSection } from "./LegendSection.vue";
export { default as CanvasLegend } from "./CanvasLegend.vue";
export { default as LegendItem } from "./LegendItem.vue";

/** A frame in miniature, drawn like the node it stands for. */
// Each frame names its own border colour: two on one element resolve by class name, not intent.
export const legendFrameVariants = cva("h-3.5 w-6 rounded-[4px] border", {
  variants: {
    variant: {
      solution: "border-surface-border bg-background",
      site: "border-dashed border-surface-border",
      // A disabled flow: its node goes hollow, its icon stays as it is.
      dormant: "flex items-center justify-center border-dashed border-surface-border bg-canvas",
      group: "border-surface-border shadow-[inset_0_3px_0_var(--color-muted)]",
      shared:
        "border-surface-border shadow-[3px_-3px_0_-1px_var(--color-card),3px_-3px_0_0_var(--color-surface-border)]",
      unresolved: "border-dashed border-severity-warning",
      ghost: "border-dashed border-ghost",
      end: "border-surface-border bg-muted",
    },
  },
});
