import type { VariantProps } from "class-variance-authority";

import { cva } from "class-variance-authority";

export { default as RelationBadge } from "./RelationBadge.vue";

/**
 * What an edge does, as a word: a pill with the edge's icon in the colour its stroke has on the
 * canvas (`STROKE[style].tone`), or plain quiet text in front of a chip ("legt an").
 */
export const relationBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 text-caption whitespace-nowrap [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      appearance: {
        badge: "h-5 rounded-full border px-1.75 leading-none font-medium",
        plain: "text-muted-foreground",
      },
      tone: {
        flow: "",
        app: "",
        warning: "",
        edge: "",
        "edge-call": "",
        "edge-subtle": "",
      },
    },
    compoundVariants: [
      {
        appearance: "badge",
        tone: "flow",
        class: "border-transparent bg-tech-flow-subtle text-tech-flow",
      },
      {
        appearance: "badge",
        tone: "app",
        class: "border-transparent bg-tech-app-subtle text-tech-app",
      },
      {
        appearance: "badge",
        tone: "warning",
        class:
          "border-severity-warning-border bg-severity-warning-subtle text-severity-warning-foreground",
      },
      {
        appearance: "badge",
        tone: ["edge", "edge-call", "edge-subtle"],
        class: "bg-background text-foreground",
      },
    ],
    defaultVariants: { appearance: "badge" },
  },
);

export type RelationBadgeVariants = VariantProps<typeof relationBadgeVariants>;
