<script setup lang="ts">
import { ChevronDown } from "@lucide/vue";

import { useSemanticZoom } from "@/composables/useSemanticZoom";

import type { NodeRowData } from ".";

import { rowCardChevronVariants, rowCardHeaderVariants, rowCardVariants, NodeRow } from ".";
import { useCanvas } from "../../graph-canvas/context";

defineProps<{
  /** The node's id: the header asks the canvas to fold this node. */
  id: string;
  title: string;
  detail?: string;
  rows: NodeRowData[];
  expanded: boolean;
  /** Shows the rows while folded too: a preview of the first few. */
  preview?: boolean;
  selected?: boolean;
  dimmed?: boolean;
}>();

defineSlots<{ icon: () => unknown }>();

const canvas = useCanvas();
const level = useSemanticZoom();
</script>

<template>
  <div :class="rowCardVariants({ selected, dimmed })">
    <button
      type="button"
      :title="title"
      :aria-expanded="expanded"
      :aria-label="level === 'detail' ? undefined : title"
      :class="rowCardHeaderVariants({ expanded: expanded || preview })"
      @click.stop="canvas.toggle(id)"
    >
      <ChevronDown :class="rowCardChevronVariants({ expanded })" aria-hidden="true" />
      <slot name="icon" />
      <span v-if="level === 'detail'" class="flex min-w-0 flex-1 flex-col">
        <span class="truncate text-xs leading-[15px] font-semibold">{{ title }}</span>
        <span v-if="detail" class="truncate text-caption-sm leading-[14px] text-muted-foreground">
          {{ detail }}
        </span>
      </span>
      <span v-else class="h-2/5 w-3/5 rounded-[1.5px] bg-muted-foreground/30" />
    </button>
    <div v-if="expanded || preview" class="pt-[3px]">
      <NodeRow v-for="row in rows" :key="row.id" :row="row" @click.stop="canvas.activate(row.id)" />
    </div>
  </div>
</template>
