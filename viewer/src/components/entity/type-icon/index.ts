import type { VariantProps } from "class-variance-authority";

import { cva } from "class-variance-authority";

export { default as TypeIcon } from "./TypeIcon.vue";

/**
 * A node type's product icon (see NODE_META), in its own colours: Microsoft's terms forbid
 * recolouring it, so it sits on no tile, and a state (a disabled flow) shows on its node instead.
 */
export const typeIconVariants = cva(
  "inline-flex shrink-0 items-center justify-center [&_svg]:size-full",
  {
    variants: {
      size: {
        xs: "size-3",
        sm: "size-4",
        md: "size-5",
        lg: "size-8",
        xl: "size-9",
      },
    },
    defaultVariants: { size: "sm" },
  },
);

export type TypeIconVariants = VariantProps<typeof typeIconVariants>;
