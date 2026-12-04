<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { useSemanticZoom } from "@/composables/useSemanticZoom";
import { TypeIcon } from "@/components/entity/type-icon";
import { EDGE_META, NODE_META } from "@/lib/meta";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

import type { NodeRowData } from ".";

import { toneFillVariants, nodeRowVariants, barVariants, barShape } from ".";

const props = defineProps<{
  row: NodeRowData;
  class?: HTMLAttributes["class"];
}>();

const t = useT();
const level = useSemanticZoom();
</script>

<template>
  <button
    type="button"
    :title="row.label"
    :aria-label="level === 'detail' ? undefined : row.label"
    :class="
      cn(
        nodeRowVariants({ selected: row.selected, dimmed: row.dimmed, dormant: row.dormant }),
        props.class,
      )
    "
  >
    <template v-if="level === 'detail'">
      <TypeIcon :type="row.type" size="sm" />
      <span class="truncate">{{ row.label }}</span>
      <span v-if="row.verb" class="ml-auto shrink-0 text-caption font-normal text-muted-foreground">
        {{ t(EDGE_META[row.verb].verbKey) }}
      </span>
    </template>
    <span
      v-else
      :class="
        cn(
          toneFillVariants({ tone: NODE_META[row.type].tone }),
          barVariants({ shape: barShape(row.type), hollow: row.dormant }),
        )
      "
    />
  </button>
</template>
