import type { VariantProps } from "class-variance-authority";

import { cva } from "class-variance-authority";

export { default as EntityHeader } from "./EntityHeader.vue";

/** The head of a node's detail: in the inspector (default) or on a finding's detail (lg). */
export const entityHeaderNameVariants = cva("font-semibold tracking-tight wrap-anywhere", {
  variants: {
    size: {
      default: "text-base leading-5.25",
      lg: "text-xl leading-6.5",
    },
  },
  defaultVariants: { size: "default" },
});

export const entityHeaderSubtitleVariants = cva("truncate text-muted-foreground", {
  variants: {
    size: {
      default: "text-xs",
      lg: "text-body-sm",
    },
  },
  defaultVariants: { size: "default" },
});

export type EntityHeaderVariants = VariantProps<typeof entityHeaderNameVariants>;
