import type { VariantProps } from "class-variance-authority";

import { cva } from "class-variance-authority";

export { default as CountRow } from "./CountRow.vue";

/**
 * One line of a tally: icon, label, a note, the number on the right. A clickable row gets a hover
 * surface and padding for it; a list of them sits in a container with `-mx-1.5`, so its icons
 * still line up with the text around it.
 */
export const countRowVariants = cva(
  "flex h-7 w-full min-w-0 items-center gap-2.5 text-left text-body text-foreground",
  {
    variants: {
      interactive: {
        true: "rounded-md px-1.5 outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50",
        false: "",
      },
    },
    defaultVariants: { interactive: false },
  },
);

export const countRowCountVariants = cva("ml-auto shrink-0 tabular-nums", {
  variants: {
    emphasis: {
      strong: "font-semibold",
      muted: "text-xs text-muted-foreground",
    },
  },
  defaultVariants: { emphasis: "strong" },
});

export type CountRowCountVariants = VariantProps<typeof countRowCountVariants>;
