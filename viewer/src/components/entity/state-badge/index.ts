import { cva } from "class-variance-authority";

export { default as StateBadge } from "./StateBadge.vue";

/** The dot in front of a flow's state. */
export const stateDotVariants = cva("size-1.5 shrink-0 rounded-full", {
  variants: {
    state: {
      enabled: "bg-success",
      // Hollow, like a disabled flow's outline on the canvas.
      disabled: "inset-ring-[1.5px] inset-ring-ghost",
      unknown: "bg-muted-foreground/50",
    },
  },
});
