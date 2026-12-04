<script setup lang="ts">
import { BookOpen, Minus, Plus, Scan } from "@lucide/vue";
import { ref } from "vue";

import { PopoverContent, PopoverTrigger, Popover } from "@/components/ui/popover";
import { ButtonGroupText, ButtonGroup } from "@/components/ui/button-group";
import { useGraph } from "@/composables/useGraph";
import { Button } from "@/components/ui/button";
import { useT } from "@/composables/useT";

import { useCanvas } from "../graph-canvas/context";
import { CanvasLegend } from "../canvas-legend";

const t = useT();
const { locale } = useGraph();
const canvas = useCanvas();

const percent = new Intl.NumberFormat(locale, { style: "percent" });
const legendOpen = ref(false);
</script>

<template>
  <!-- Opaque behind the buttons: outline buttons are translucent in dark, and nodes pass below. -->
  <ButtonGroup class="rounded-lg bg-background shadow-xs">
    <Button
      variant="outline"
      size="icon-sm"
      :title="t('graphZoomOut')"
      :aria-label="t('graphZoomOut')"
      @click="canvas.zoomOut()"
    >
      <Minus />
    </Button>
    <ButtonGroupText
      :title="t('graphZoomLevel')"
      class="h-8 min-w-14 justify-center bg-control px-2 text-xs font-normal tabular-nums"
    >
      {{ percent.format(canvas.zoom.value) }}
    </ButtonGroupText>
    <Button
      variant="outline"
      size="icon-sm"
      :title="t('graphZoomIn')"
      :aria-label="t('graphZoomIn')"
      @click="canvas.zoomIn()"
    >
      <Plus />
    </Button>
    <Button
      variant="outline"
      size="icon-sm"
      :title="t('uiFit')"
      :aria-label="t('uiFit')"
      @click="canvas.fit()"
    >
      <Scan />
    </Button>
    <Popover v-model:open="legendOpen">
      <PopoverTrigger as-child>
        <Button variant="outline" size="sm" class="text-xs">
          <BookOpen />
          {{ t("uiLegend") }}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        :side-offset="8"
        class="w-[860px] gap-0 rounded-[10px] px-3.5 py-3 text-body-sm"
      >
        <CanvasLegend @close="legendOpen = false" />
      </PopoverContent>
    </Popover>
    <!-- A view's own panels, toggled from here like the legend (the overview's environment card). -->
    <slot />
  </ButtonGroup>
</template>
