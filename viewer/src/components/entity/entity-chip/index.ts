import type { VariantProps } from "class-variance-authority";

import { cva } from "class-variance-authority";

export { default as EntityChip } from "./EntityChip.vue";

/**
 * A node as a chip: its type icon and its name. What the node is decides the look — an unresolved
 * list is a ghost, a disabled flow is dormant — unless the caller sets `variant`. `plain` drops
 * the chip's frame, for a node named inside a table cell or another chip.
 */
export const entityChipVariants = cva(
  "inline-flex h-6 max-w-full min-w-0 shrink-0 items-center gap-1.5 rounded-md border bg-card pr-2 pl-0.75 text-body-sm font-medium whitespace-nowrap text-foreground",
  {
    variants: {
      variant: {
        default: "",
        // Referenced but not found on its site: there is no object behind it.
        ghost: "border-dashed border-severity-warning bg-transparent italic",
        // A disabled flow: it exists, it just never runs.
        dormant: "text-muted-foreground",
      },
      appearance: {
        chip: "",
        plain: "border-transparent bg-transparent px-0",
      },
      selected: {
        true: "border-foreground ring-1 ring-foreground",
        false: "",
      },
      interactive: {
        true: "outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50",
        false: "",
      },
    },
    compoundVariants: [
      // Without a frame there is no dashed border to say it: the warning colour does.
      {
        variant: "ghost",
        appearance: "plain",
        class: "text-severity-warning-foreground not-italic",
      },
    ],
    defaultVariants: {
      variant: "default",
      appearance: "chip",
      selected: false,
      interactive: false,
    },
  },
);

export type EntityChipVariants = VariantProps<typeof entityChipVariants>;
