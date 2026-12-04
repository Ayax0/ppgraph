import type { VariantProps } from "class-variance-authority";

import { cva } from "class-variance-authority";

export { default as SourcesStatus } from "./SourcesStatus.vue";

/**
 * `default`: the sidebar's status, the report's date beneath it. `sm`: one muted line, for a place
 * that shows the date itself (the environment card).
 */
export const sourcesStatusVariants = cva("flex [&>svg]:shrink-0", {
  variants: {
    size: {
      default: "items-start gap-2 [&>svg]:mt-px [&>svg]:size-4",
      sm: "items-center gap-1.5 text-xs text-muted-foreground [&>svg]:size-3.5",
    },
  },
  defaultVariants: { size: "default" },
});

export const sourcesStatusLabelVariants = cva("", {
  variants: {
    size: {
      default: "text-body-sm font-medium",
      sm: "",
    },
  },
  defaultVariants: { size: "default" },
});

export type SourcesStatusVariants = VariantProps<typeof sourcesStatusVariants>;
