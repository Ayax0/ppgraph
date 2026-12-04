import type { NodeType } from "@shared/types";
import type { Node } from "@xyflow/vue";

import { cva } from "class-variance-authority";

export { default as SectionNode } from "./SectionNode.vue";

// A type alias, not an interface: xyflow requires node data to be a Record<string, unknown>.
export type SectionNodeData = {
  /** The site's name ("Purchasing"), or a bucket's title ("Wird gestartet"). */
  caption: string;
  /** Muted text after a bucket's title ("1 Cloud Flow · ändert zurück"). */
  detail?: string;
  /** Whose icon leads a site caption: `site`, or `table` for the Dataverse section. */
  type?: NodeType;
  /**
   * - site: a dashed frame around a site's lists, captioned in small caps
   * - bucket: no frame, a caption over a group of nodes in the same role
   */
  variant?: "bucket" | "site";
  dimmed?: boolean;
};

export type SectionCanvasNode = Node<SectionNodeData, "section">;

export const sectionNodeVariants = cva("relative size-full", {
  variants: {
    variant: {
      site: "rounded-lg border border-surface-border border-dashed",
      bucket: "",
    },
    dimmed: { true: "opacity-30" },
  },
  defaultVariants: { variant: "site" },
});

export const sectionCaptionVariants = cva(
  "absolute flex origin-top-left items-center gap-[5px] whitespace-nowrap text-muted-foreground",
  {
    variants: {
      variant: {
        site: "top-1 left-1.5 max-w-full text-caption-xs leading-none font-medium tracking-[.04em] uppercase",
        // A bucket's caption may run past its column, as the mockup's "Wird gestartet · …" does.
        bucket: "top-0 left-0 text-caption font-medium",
      },
    },
    defaultVariants: { variant: "site" },
  },
);

export const sectionTitleVariants = cva("truncate", {
  variants: {
    variant: {
      site: "",
      bucket: "font-semibold text-foreground",
    },
  },
  defaultVariants: { variant: "site" },
});
