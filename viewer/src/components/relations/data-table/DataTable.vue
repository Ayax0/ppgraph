<script setup lang="ts" generic="TData extends RowData">
import type { SortingState, RowData, Header } from "@tanstack/vue-table";
import type { HTMLAttributes } from "vue";

import { ChevronsUpDown, ChevronDown, ChevronUp } from "@lucide/vue";
import { FlexRender, useTable } from "@tanstack/vue-table";
import { useElementSize, useScroll } from "@vueuse/core";
import { useTemplateRef, computed, toRef } from "vue";

import {
  TableHeader,
  TableEmpty,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Table,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

import type { DataTableFeatures, DataTableColumns } from ".";

import { dataTableRowVariants, sortButtonVariants, dataTableFeatures } from ".";

/**
 * A sortable table in a bordered box that scrolls on its own, under a header that stays. The
 * caller decides the columns (cells are render functions) and hands in the rows already
 * filtered; this only sorts and renders them. Rows are one line high, so only those in view are
 * rendered: a large environment has more than a thousand.
 */
const props = defineProps<{
  columns: DataTableColumns<TData>;
  data: readonly TData[];
  /** Stable ids, so a row keeps its DOM when the rows are filtered or re-sorted. */
  rowId: (row: TData) => string;
  initialSorting?: SortingState;
  /** Makes rows clickable. Clicks on a link or button inside the row stay theirs. */
  onRowClick?: (row: TData) => void;
  class?: HTMLAttributes["class"];
}>();

defineSlots<{
  /** Shown in place of the rows when there are none. */
  empty?: () => unknown;
}>();

const table = useTable({
  features: dataTableFeatures,
  columns: props.columns,
  data: toRef(() => props.data),
  getRowId: (row: TData) => props.rowId(row),
  initialState: { sorting: props.initialSorting ?? [] },
});

/** Matches the cells' `h-10`. */
const ROW_HEIGHT = 40;
/** Rows rendered beyond either edge, so scrolling and tabbing never meet an empty row. */
const OVERSCAN = 10;

const box = useTemplateRef<HTMLElement>("box");
const { y } = useScroll(box);
const { height } = useElementSize(box);

const rows = computed(() => table.getRowModel().rows);
const range = computed(() => {
  const count = Math.ceil(height.value / ROW_HEIGHT) + 2 * OVERSCAN;
  // Kept within the rows: after a filter the box may still be scrolled further down than they reach.
  const top = Math.min(Math.floor(y.value / ROW_HEIGHT) - OVERSCAN, rows.value.length - count);
  const first = Math.max(0, top);
  return { first, last: Math.min(rows.value.length, first + count) };
});
const shown = computed(() => rows.value.slice(range.value.first, range.value.last));
const before = computed(() => range.value.first * ROW_HEIGHT);
const after = computed(() => (rows.value.length - range.value.last) * ROW_HEIGHT);

// Only the rows in view are in the DOM: the table tells assistive technology how many there are,
// each row where it stands (1-based, the header rows first). The columns never change.
const headerRows = table.getHeaderGroups().length;
const rowCount = computed(() => headerRows + rows.value.length);
const rowIndex = (shownIndex: number) => headerRows + range.value.first + shownIndex + 1;

type SortHeader = Header<DataTableFeatures, TData, unknown>;

function sortIcon(header: SortHeader) {
  const sorted = header.column.getIsSorted();
  if (!sorted) return ChevronsUpDown;
  return sorted === "asc" ? ChevronDown : ChevronUp;
}

function ariaSort(header: SortHeader) {
  const sorted = header.column.getIsSorted();
  if (!sorted) return undefined;
  return sorted === "asc" ? "ascending" : "descending";
}

function onClick(event: MouseEvent, row: TData) {
  if (event.target instanceof Element && event.target.closest("a, button")) return;
  props.onRowClick?.(row);
}
</script>

<template>
  <div
    ref="box"
    :class="
      cn(
        'overflow-auto rounded-xl border border-surface-border bg-card shadow-xs [&_[data-slot=table-container]]:overflow-visible',
        props.class,
      )
    "
  >
    <Table class="table-fixed border-separate border-spacing-0 text-body" :aria-rowcount="rowCount">
      <TableHeader>
        <TableRow
          v-for="(group, index) in table.getHeaderGroups()"
          :key="group.id"
          :aria-rowindex="index + 1"
          class="hover:bg-transparent"
        >
          <TableHead
            v-for="header in group.headers"
            :key="header.id"
            :aria-sort="ariaSort(header)"
            :class="
              cn(
                'sticky top-0 z-1 border-b border-surface-border bg-card px-3 text-body-sm text-muted-foreground',
                header.column.columnDef.meta?.class,
              )
            "
          >
            <button
              v-if="header.column.getCanSort()"
              type="button"
              :class="sortButtonVariants({ sorted: Boolean(header.column.getIsSorted()) })"
              @click="header.column.toggleSorting()"
            >
              <FlexRender :header="header" />
              <component :is="sortIcon(header)" aria-hidden="true" />
            </button>
            <FlexRender v-else :header="header" />
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <tr v-if="before" aria-hidden="true" :style="{ height: `${before}px` }" />
        <TableRow
          v-for="(row, index) in shown"
          :key="row.id"
          :aria-rowindex="rowIndex(index)"
          :class="dataTableRowVariants({ clickable: Boolean(onRowClick) })"
          @click="onClick($event, row.original)"
        >
          <TableCell
            v-for="cell in row.getAllCells()"
            :key="cell.id"
            :class="
              cn(
                'h-10 overflow-hidden border-b border-surface-border px-3 py-0 group-last/row:border-b-0',
                cell.column.columnDef.meta?.class,
              )
            "
          >
            <FlexRender :cell="cell" />
          </TableCell>
        </TableRow>
        <tr v-if="after" aria-hidden="true" :style="{ height: `${after}px` }" />
        <TableEmpty v-if="!rows.length" :colspan="columns.length">
          <slot name="empty" />
        </TableEmpty>
      </TableBody>
    </Table>
  </div>
</template>
