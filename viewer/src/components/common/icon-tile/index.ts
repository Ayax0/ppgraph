import type { VariantProps } from "class-variance-authority";

import { cva } from "class-variance-authority";

export { default as IconTile } from "./IconTile.vue";

/**
 * A square that holds an icon or two letters: the solution marker in the sidebar, the tile in front
 * of a question or a finding. Node types show their product icon instead (TypeIcon).
 */
export const iconTileVariants = cva(
  "inline-flex shrink-0 items-center justify-center font-semibold leading-none",
  {
    variants: {
      tone: {
        outline: "border bg-background text-muted-foreground",
        muted: "bg-muted text-foreground",
        critical: "bg-severity-critical-subtle text-severity-critical-foreground",
        warning: "bg-severity-warning-subtle text-severity-warning-foreground",
        info: "bg-muted text-muted-foreground",
      },
      size: {
        xs: "size-4.5 rounded-[min(var(--radius-sm),25%)] text-micro [&_svg]:size-2.5",
        sm: "size-5 rounded-[min(var(--radius-sm),25%)] text-micro [&_svg]:size-3",
        md: "size-7 rounded-md text-xs [&_svg]:size-3.75",
        lg: "size-7.5 rounded-md text-xs [&_svg]:size-4",
      },
    },
    defaultVariants: { tone: "outline", size: "sm" },
  },
);

export type IconTileVariants = VariantProps<typeof iconTileVariants>;
