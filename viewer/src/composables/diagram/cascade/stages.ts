import type { StageColumn } from "@/components/impact/stage-header";
import type { TranslationKey, Translate } from "@/composables/useT";
import type { CascadeColumn, FlowItem } from "@/lib/layout/flow";
import type { ImpactVerb } from "@/lib/meta";
import type { Cascade } from "@/lib/graph";

import type { CascadeScene } from "./scene";

/** Flows the stage starts in an item: a stack's every member, none for a flow this verb skips. */
function flowsIn(item: FlowItem, scene: CascadeScene): number {
  if ("rows" in item) return item.rows.length;
  const flow = scene.items.get(item.id);
  return flow?.role === "flow" && !flow.skipped ? 1 : 0;
}

const CHANGED: Record<ImpactVerb, TranslationKey> = {
  create: "impactColumnCreated",
  update: "impactColumnUpdated",
  delete: "impactColumnDeleted",
};

/**
 * The stage header's columns: "Geändert" over the changed node, "Stufe 1 · 10 Flows" over each
 * flow stage (counting a stack's every flow), "schreiben in" over the lists they write.
 */
export function stageColumns(
  result: Cascade,
  scene: CascadeScene,
  columns: readonly CascadeColumn[],
  t: Translate,
): StageColumn[] {
  return columns.map((column, index): StageColumn => {
    const role = result.columns[index]?.role;
    const stage = result.columns[index]?.stage ?? null;
    const base = { x: column.x, width: column.width };
    if (role === "flows" && stage !== null) {
      const items = scene.stages[index] ?? [];
      const count = items.reduce((sum, item) => sum + flowsIn(item, scene), 0);
      const label = t("impactColumnStage", { stage, count });
      return { ...base, label, isStage: true, short: t("impactColumnMore", { stage }) };
    }
    const label = t(role === "source" ? CHANGED[result.verb] : "impactColumnTargets");
    return { ...base, label, isStage: false, short: label };
  });
}
