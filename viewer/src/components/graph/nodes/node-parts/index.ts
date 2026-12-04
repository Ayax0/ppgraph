import type { VariantProps } from "class-variance-authority";
import type { NodeType } from "@shared/types";

import { cva } from "class-variance-authority";

import type { ViewEdgeKind } from "@/lib/meta";

export { default as SeverityMarker } from "./SeverityMarker.vue";
export { default as NodeRow } from "./NodeRow.vue";
export { default as RowCard } from "./RowCard.vue";
export { useScreenSized } from "./screen-sized";

/**
 * A technology colour as a fill: bars, chip squares, proportion segments (see NODE_META). Also
 * the current colour, for the outline a dormant bar is drawn with instead.
 */
export const toneFillVariants = cva("", {
  variants: {
    tone: {
      sharepoint: "bg-tech-sharepoint text-tech-sharepoint",
      dataverse: "bg-tech-dataverse text-tech-dataverse",
      flow: "bg-tech-flow text-tech-flow",
      app: "bg-tech-app text-tech-app",
    },
  },
});

/** The bar that stands in for a node below the detail level. */
export const barVariants = cva("h-2/5 w-full", {
  variants: {
    shape: {
      box: "rounded-[1.5px]",
      pill: "rounded-full",
      tab: "rounded-l-[1.5px] rounded-r-full",
    },
    hollow: { true: "bg-transparent! opacity-70 ring-[1.5px] ring-current ring-inset" },
    selected: {
      true: "outline-[1.5px] outline-offset-2 outline-foreground",
    },
    dimmed: { true: "opacity-30" },
  },
  defaultVariants: { shape: "box" },
});

export type BarShape = NonNullable<VariantProps<typeof barVariants>["shape"]>;

const BAR_SHAPE: Partial<Record<NodeType, BarShape>> = {
  flow: "pill",
  app: "tab",
};

/**
 * Flows are pills (an action, not a store); an app's bar is square where it starts and round
 * where it reaches into its data.
 */
export function barShape(type: NodeType): BarShape {
  return BAR_SHAPE[type] ?? "box";
}

/** A finding on a node: the flag on a box's corner, or the dot on a bar or chip. */
export const severityMarkerVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-full",
  {
    variants: {
      severity: {
        critical: "bg-severity-critical",
        warning: "bg-severity-warning",
        info: "bg-severity-info",
      },
      variant: {
        flag: "size-4 text-background ring-2 ring-canvas [&_svg]:size-2.5",
        dot: "size-[9px] ring-2 ring-background",
      },
    },
    defaultVariants: { variant: "flag" },
  },
);

export type SeverityMarkerVariants = VariantProps<typeof severityMarkerVariants>;

/** One member of a stack or group, drawn as a row inside the node. */
export type NodeRowData = {
  /** The member's own node id: choosing the row reports this id. */
  id: string;
  label: string;
  type: NodeType;
  /** What the member does to the node in focus ("legt an"), right-aligned. */
  verb?: ViewEdgeKind;
  selected?: boolean;
  dimmed?: boolean;
  /** A disabled flow. */
  dormant?: boolean;
};

export const nodeRowVariants = cva(
  "flex h-[30px] w-full shrink-0 items-center gap-2 px-2.5 text-left text-xs font-medium whitespace-nowrap outline-none hover:bg-muted/60 focus-visible:bg-muted",
  {
    variants: {
      selected: { true: "bg-accent shadow-[inset_2px_0_0_var(--color-foreground)]" },
      dimmed: { true: "opacity-30" },
      dormant: { true: "text-muted-foreground" },
    },
  },
);

/** The card of a stack or group: a header that folds, rows below it. */
export const rowCardVariants = cva(
  "flex size-full flex-col overflow-hidden rounded-[10px] border bg-card text-foreground shadow-xs dark:shadow-none",
  {
    variants: {
      // Either colour, never both: two on one element resolve by class name, not by intent.
      selected: {
        true: "border-foreground ring-1 ring-foreground",
        false: "border-surface-border",
      },
      dimmed: { true: "opacity-30" },
    },
    defaultVariants: { selected: false },
  },
);

/** Folded, the header is all of the card, so it has no line below it. */
export const rowCardHeaderVariants = cva(
  "flex w-full shrink-0 items-center gap-[7px] pr-2.5 pl-1.5 text-left outline-none hover:bg-muted/60 focus-visible:bg-muted",
  {
    variants: {
      expanded: { true: "h-11 border-b", false: "h-full" },
    },
  },
);

export const rowCardChevronVariants = cva(
  "size-3.5 shrink-0 text-muted-foreground transition-transform",
  {
    variants: {
      expanded: { false: "-rotate-90" },
    },
  },
);
