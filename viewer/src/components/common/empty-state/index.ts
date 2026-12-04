import type { VariantProps } from "class-variance-authority";

import { cva } from "class-variance-authority";

export { default as EmptyState } from "./EmptyState.vue";

/** Nothing to show: a whole page (default) or one panel such as the inspector (compact). */
export const emptyStateVariants = cva("", {
  variants: {
    size: {
      default: "p-12",
      compact: "gap-3 p-6 [&_[data-slot=empty-title]]:text-sm",
    },
  },
  defaultVariants: { size: "default" },
});

export type EmptyStateVariants = VariantProps<typeof emptyStateVariants>;
