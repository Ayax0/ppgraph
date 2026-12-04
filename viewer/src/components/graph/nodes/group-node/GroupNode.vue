<script setup lang="ts">
import type { NodeProps } from "@xyflow/vue";

import { Layers } from "@lucide/vue";

import type { GroupCanvasNode } from ".";

import { RowCard } from "../node-parts";

defineProps<NodeProps<GroupCanvasNode>>();
</script>

<template>
  <RowCard
    :id="id"
    :title="data.title"
    :detail="data.detail"
    :rows="data.rows"
    :expanded="data.expanded"
    :selected="data.selected"
    :dimmed="data.dimmed"
  >
    <template #icon>
      <span
        class="flex size-5 shrink-0 items-center justify-center rounded-[5px] border text-muted-foreground"
      >
        <Layers class="size-3" aria-hidden="true" />
      </span>
    </template>
  </RowCard>
</template>
