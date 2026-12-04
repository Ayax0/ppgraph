import type { GraphNode } from "@shared/types";

import { createColumnHelper } from "@tanstack/vue-table";
import { h } from "vue";

import type { DataTableFeatures, DataTableColumns } from "@/components/relations/data-table";
import type { Translate } from "@/composables/useT";
import type { RelationRow } from "@/lib/graph";

import { RelationBadge } from "@/components/entity/relation-badge";
import { EntityChip } from "@/components/entity/entity-chip";
import { textSort } from "@/components/relations/data-table";
import { NO_SOLUTION, rowSubject } from "@/lib/graph";
import { EDGE_META } from "@/lib/meta";

import RelationDetail from "./RelationDetail.vue";
import DiagramLink from "./DiagramLink.vue";

const helper = createColumnHelper<DataTableFeatures, RelationRow>();

// A table is read for names: an unresolved list keeps its GUID, with the broken link beside it.
const endpoint = (node: GraphNode) => h(EntityChip, { node, appearance: "plain", showName: true });

/**
 * Von · Relation · Nach · Bedingung / Aktion · Lösung, and the link into the diagram. Every
 * column sorts as text in the report's language; the widths follow the mockup.
 */
export function relationColumns(
  t: Translate,
  compare: (a: string, b: string) => number,
): DataTableColumns<RelationRow> {
  const sortFn = textSort<RelationRow>(compare);
  const solutionNames = (row: RelationRow): string =>
    row.solutions
      .map((solution) => (solution === NO_SOLUTION ? t("uiNoSolutionGroup") : solution))
      .join(", ");

  return helper.columns([
    helper.accessor((row) => row.from.label, {
      id: "from",
      header: t("uiColFrom"),
      sortFn,
      cell: ({ row }) => endpoint(row.original.from),
      meta: { class: "w-1/4" },
    }),
    helper.accessor((row) => t(EDGE_META[row.kind].verbKey), {
      id: "relation",
      header: t("uiColRelation"),
      sortFn,
      cell: ({ row }) => h(RelationBadge, { kind: row.original.kind }),
      meta: { class: "w-28" },
    }),
    helper.accessor((row) => row.to.label, {
      id: "to",
      header: t("uiColTo"),
      sortFn,
      cell: ({ row }) => endpoint(row.original.to),
      meta: { class: "w-1/4" },
    }),
    helper.accessor((row) => [...row.conditions, ...row.actions].join(" "), {
      id: "detail",
      header: t("uiColDetail"),
      sortFn,
      cell: ({ row }) =>
        h(RelationDetail, { conditions: row.original.conditions, actions: row.original.actions }),
    }),
    helper.accessor(solutionNames, {
      id: "solutions",
      header: t("uiColSolution"),
      sortFn,
      cell: ({ row }) => {
        const names = solutionNames(row.original);
        return h("span", { class: "block truncate text-muted-foreground", title: names }, names);
      },
      meta: { class: "w-40" },
    }),
    helper.display({
      id: "actions",
      header: () => h("span", { class: "sr-only" }, t("relationsActions")),
      cell: ({ row }) => h(DiagramLink, { node: rowSubject(row.original) }),
      meta: { class: "w-12 px-1.5 text-right" },
    }),
  ]);
}
