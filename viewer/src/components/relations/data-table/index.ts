import type { ColumnHelper, RowData, SortFn } from "@tanstack/vue-table";

import {
  createSortedRowModel,
  rowSortingFeature,
  tableFeatures,
  metaHelper,
} from "@tanstack/vue-table";
import { cva } from "class-variance-authority";

export { default as DataTable } from "./DataTable.vue";

/** Per column: width and padding of its head and cells (the table is laid out fixed). */
export interface DataTableColumnMeta {
  class?: string;
}

/** What every DataTable can do: sort by a column. Filtering happens before the data comes in. */
export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  columnMeta: metaHelper<DataTableColumnMeta>(),
});

export type DataTableFeatures = typeof dataTableFeatures;

/** Columns as `createColumnHelper<DataTableFeatures, TData>().columns([...])` returns them. */
export type DataTableColumns<TData extends RowData> = ReturnType<
  ColumnHelper<DataTableFeatures, TData>["columns"]
>;

/** Sorts a column by its value as text, with the given comparison (a locale's collator). */
export function textSort<TData extends RowData>(
  compare: (a: string, b: string) => number,
): SortFn<DataTableFeatures, TData> {
  return (a, b, columnId) =>
    compare(String(a.getValue(columnId) ?? ""), String(b.getValue(columnId) ?? ""));
}

/** A sortable column's head: quiet until it is the one the rows are sorted by. */
export const sortButtonVariants = cva(
  "-mx-1 inline-flex h-7 items-center gap-1 rounded-md px-1 font-medium outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-3.5",
  {
    variants: {
      sorted: {
        true: "text-foreground",
        false: "text-muted-foreground",
      },
    },
    defaultVariants: { sorted: false },
  },
);

/** A row that opens something gets the pointer; its links and buttons still work on their own. */
export const dataTableRowVariants = cva("group/row", {
  variants: {
    clickable: {
      true: "cursor-pointer",
      false: "",
    },
  },
  defaultVariants: { clickable: false },
});
