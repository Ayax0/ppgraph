import type { VariantProps } from "class-variance-authority";

import { cva } from "class-variance-authority";

export { default as ConditionCode } from "./ConditionCode.vue";

/**
 * A trigger condition as the flow has it, in mono on a muted ground. Inline it sits in a sentence
 * or a row; as a block it takes the width it gets. Both wrap long expressions; `truncate` keeps a
 * table row to one line and puts the whole condition in the tooltip.
 */
export const conditionCodeVariants = cva("bg-muted font-mono text-caption text-foreground", {
  variants: {
    layout: {
      inline: "inline rounded-sm px-1.25 py-px leading-5 box-decoration-clone",
      block: "block rounded-md px-2 py-1.5 leading-normal",
    },
    overflow: {
      wrap: "wrap-anywhere whitespace-pre-wrap",
      truncate: "max-w-full truncate",
    },
  },
  // An inline box can only cut its text off once it is a block of its own.
  compoundVariants: [
    { layout: "inline", overflow: "truncate", class: "inline-block align-middle" },
  ],
  defaultVariants: { layout: "inline", overflow: "wrap" },
});

export type ConditionCodeVariants = VariantProps<typeof conditionCodeVariants>;
