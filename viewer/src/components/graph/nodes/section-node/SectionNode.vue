<script setup lang="ts">
import type { NodeProps } from "@xyflow/vue";

import { useSemanticZoom } from "@/composables/useSemanticZoom";
import { TypeIcon } from "@/components/entity/type-icon";

import type { SectionCanvasNode } from ".";

import { sectionCaptionVariants, sectionTitleVariants, sectionNodeVariants } from ".";
import { useScreenSized } from "../node-parts";

defineProps<NodeProps<SectionCanvasNode>>();

const level = useSemanticZoom();
const screenSized = useScreenSized();
</script>

<template>
  <div :class="sectionNodeVariants({ variant: data.variant, dimmed: data.dimmed })">
    <span
      v-if="level !== 'far'"
      :title="data.caption"
      :class="sectionCaptionVariants({ variant: data.variant })"
      :style="screenSized"
    >
      <TypeIcon v-if="data.type" :type="data.type" size="xs" />
      <span :class="sectionTitleVariants({ variant: data.variant })">
        {{ data.caption }}
      </span>
      <span v-if="data.detail" class="truncate">{{ data.detail }}</span>
    </span>
  </div>
</template>
