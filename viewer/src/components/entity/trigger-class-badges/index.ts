import { cva } from "class-variance-authority";

export { default as TriggerClassBadges } from "./TriggerClassBadges.vue";

/** One write verb a trigger reacts to; highlighted when it is the one that matters here. */
export const triggerVerbVariants = cva("h-5 px-1.75 text-caption", {
  variants: {
    highlighted: {
      false: "border-transparent bg-muted text-foreground",
      true: "border-severity-critical-border bg-severity-critical-subtle text-severity-critical-foreground",
    },
  },
  defaultVariants: { highlighted: false },
});
