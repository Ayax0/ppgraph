import { cva } from "class-variance-authority";

export { default as VerbSwitch } from "./VerbSwitch.vue";
export { default as LensSwitch } from "./LensSwitch.vue";

/** The two lenses on one node: what a write sets off, and what hangs on it. */
export type Lens = "neighbourhood" | "cascade";

/** A segmented switch: the options on a muted track, the active one raised. */
export const segmentedVariants = cva("rounded-[9px] bg-muted p-[3px]");

export const segmentVariants = cva(
  "h-[26px] min-w-0 rounded-[6px] px-2.5 text-body font-medium text-muted-foreground hover:bg-transparent data-[state=on]:bg-segment-active data-[state=on]:text-foreground data-[state=on]:shadow-xs [&_svg:not([class*=size-])]:size-3.5",
);
