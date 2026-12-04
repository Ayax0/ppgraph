import { cva } from "class-variance-authority";

export { default as FindingDetail } from "./FindingDetail.vue";
export { default as FindingFacts } from "./FindingFacts.vue";

/** "keine" where a condition would be: alarming only where its absence is the finding. */
export const missingFactVariants = cva("", {
  variants: {
    alarming: {
      true: "font-medium text-severity-critical-foreground",
      false: "text-muted-foreground",
    },
  },
  defaultVariants: { alarming: false },
});
