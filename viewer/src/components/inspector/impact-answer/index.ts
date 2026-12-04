import type { VariantProps } from "class-variance-authority";
import type { Component } from "vue";

import { CircleExclamationPoint, CircleCheck } from "@lucide/vue";
import { cva } from "class-variance-authority";

export { default as ImpactAnswer } from "./ImpactAnswer.vue";
export { default as PathStepper } from "./PathStepper.vue";

/** The sentence about endless loops: safe in green, a possible loop in the critical tone. */
export const impactGuardVariants = cva(
  "flex items-start gap-2 leading-[1.45] [&>svg]:mt-0.5 [&>svg]:size-3.5 [&>svg]:shrink-0",
  {
    variants: {
      tone: {
        success: "[&>svg]:text-success",
        critical: "text-severity-critical-foreground [&>svg]:text-severity-critical",
      },
    },
    defaultVariants: { tone: "success" },
  },
);

export type ImpactGuardVariants = VariantProps<typeof impactGuardVariants>;

export const GUARD_ICONS: Record<NonNullable<ImpactGuardVariants["tone"]>, Component> = {
  success: CircleCheck,
  critical: CircleExclamationPoint,
};
