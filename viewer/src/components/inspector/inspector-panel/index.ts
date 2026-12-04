import { cva } from "class-variance-authority";

import type { Cascade } from "@/lib/graph";

export { default as InspectorPanel } from "./InspectorPanel.vue";

/**
 * The view the inspector sits next to; decides its answer card and its sections. Links inside the
 * panel select a node through `useNavigation().select` (query `node`), in every view.
 */
export type InspectorContext =
  | {
      view: "impact";
      /** What the view draws: `cascade(model, nodeId, verb)` for the panel's node. */
      cascade: Cascade;
      /** The cascade item whose path the stepper shows: a `Cascade.nodes[].id`, not a node id. */
      item?: string;
    }
  | { view: "dependencies" }
  | { view: "overview" };

/** A finding about the node: a line in its severity's tone that opens it in the findings view. */
export const inspectorFindingVariants = cva(
  "flex h-8 w-full items-center gap-2 rounded-lg border px-2.5 text-left text-body-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 [&>svg]:size-3.5 [&>svg]:shrink-0",
  {
    variants: {
      severity: {
        critical:
          "border-severity-critical-border bg-severity-critical-subtle text-severity-critical-foreground hover:bg-severity-critical-subtle/70",
        warning:
          "border-severity-warning-border bg-severity-warning-subtle text-severity-warning-foreground hover:bg-severity-warning-subtle/70",
        info: "border-severity-info-border bg-severity-info-subtle text-severity-info-foreground hover:bg-muted",
      },
    },
  },
);
