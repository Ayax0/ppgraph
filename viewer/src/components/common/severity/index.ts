import type { VariantProps } from "class-variance-authority";

import { cva } from "class-variance-authority";

export { default as SeverityBadge } from "./SeverityBadge.vue";
export { default as SeverityDot } from "./SeverityDot.vue";

/**
 * "1 kritisch", "2 Warnungen" — or, without a count, the severity with its icon. Severity tones on
 * top of the outline Badge.
 */
export const severityBadgeVariants = cva("px-1.75 text-caption", {
  variants: {
    severity: {
      critical:
        "border-severity-critical-border bg-severity-critical-subtle text-severity-critical-foreground",
      warning:
        "border-severity-warning-border bg-severity-warning-subtle text-severity-warning-foreground",
      info: "border-transparent bg-muted text-foreground",
    },
    size: {
      default: "h-5",
      sm: "h-4.5 px-1.5",
    },
  },
  defaultVariants: { size: "default" },
});

export const severityDotVariants = cva("inline-block shrink-0 rounded-full", {
  variants: {
    severity: {
      critical: "bg-severity-critical",
      warning: "bg-severity-warning",
      info: "bg-severity-info",
    },
    size: {
      sm: "size-1.5",
      md: "size-1.75",
    },
  },
  defaultVariants: { size: "sm" },
});

export type SeverityBadgeVariants = VariantProps<typeof severityBadgeVariants>;
export type SeverityDotVariants = VariantProps<typeof severityDotVariants>;
