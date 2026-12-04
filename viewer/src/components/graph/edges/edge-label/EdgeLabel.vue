<script setup lang="ts">
import { EdgeLabelRenderer } from "@xyflow/vue";

import type { Point } from "@/lib/layout/geometry";

import { cn } from "@/lib/utils";

import { edgeLabelVariants } from ".";

defineProps<{
  /** Its centre, in diagram coordinates. */
  at: Point;
  text: string;
  title?: string;
  highlighted?: boolean;
  dimmed?: boolean;
}>();
</script>

<template>
  <EdgeLabelRenderer>
    <span
      :title="title"
      :class="cn(edgeLabelVariants({ highlighted, dimmed }))"
      :style="{ transform: `translate(${at.x}px, ${at.y}px) translate(-50%, -50%)` }"
    >
      {{ text }}
    </span>
  </EdgeLabelRenderer>
</template>
