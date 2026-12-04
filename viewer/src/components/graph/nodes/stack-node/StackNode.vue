<script setup lang="ts">
import type { NodeProps } from "@xyflow/vue";

import { TypeIcon } from "@/components/entity/type-icon";

import type { StackCanvasNode } from ".";

import { RowCard } from "../node-parts";

defineProps<NodeProps<StackCanvasNode>>();
</script>

<template>
  <RowCard
    :id="id"
    :title="data.title"
    :detail="data.subtitle"
    :rows="data.rows"
    :expanded="data.expanded"
    :preview="data.preview"
    :dimmed="data.dimmed"
  >
    <template #icon>
      <TypeIcon :type="data.type" size="md" />
    </template>
  </RowCard>
</template>
