import { cva } from "class-variance-authority";

export { default as EnvironmentCard } from "./EnvironmentCard.vue";

/** Floats on the overview canvas, top left; the page positions it. */
export const environmentCardVariants = cva(
  "flex w-76 flex-col gap-3 rounded-lg border bg-card px-3.5 pt-3.5 pb-2.5 text-card-foreground shadow-xs",
);
