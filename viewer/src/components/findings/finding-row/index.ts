import { cva } from "class-variance-authority";

export { default as FindingRow } from "./FindingRow.vue";

/** A row of the findings list; the selected one is filled, the others only on hover. */
export const findingRowVariants = cva(
  "relative flex items-start gap-3 rounded-lg px-3.5 py-3 transition-colors",
  {
    variants: {
      selected: {
        true: "bg-accent",
        false: "hover:bg-accent/50",
      },
    },
    defaultVariants: { selected: false },
  },
);
