<script setup lang="ts">
import type { NodeType } from "@shared/types";

import { X } from "@lucide/vue";

import { EDGE_STYLE_LABEL_KEYS, EDGE_STYLES, ITEM_TYPES, NODE_META } from "@/lib/meta";
import { EdgeSwatch } from "@/components/entity/edge-swatch";
import { TypeIcon } from "@/components/entity/type-icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

import { toneFillVariants, SeverityMarker, barVariants, barShape } from "../nodes/node-parts";
import { legendFrameVariants, LegendSection, LegendItem } from ".";

const emit = defineEmits<{ close: [] }>();

const t = useT();

function bar(type: NodeType, width: string) {
  return cn(
    toneFillVariants({ tone: NODE_META[type].tone }),
    barVariants({ shape: barShape(type) }),
    "h-[9px]",
    width,
  );
}
</script>

<template>
  <div class="mb-0.5 flex items-center gap-2">
    <span class="text-body-lg font-semibold">{{ t("uiLegend") }}</span>
    <span class="text-muted-foreground">{{ t("graphLegendHint") }}</span>
    <Button
      variant="ghost"
      size="icon-sm"
      class="ml-auto"
      :aria-label="t('graphClose')"
      @click="emit('close')"
    >
      <X />
    </Button>
  </div>
  <div class="grid grid-cols-4 gap-x-[18px]">
    <div>
      <LegendSection :title="t('uiNodes')">
        <LegendItem v-for="type in ITEM_TYPES" :key="type">
          <template #sample><TypeIcon :type="type" /></template>
          {{ t(NODE_META[type].labelKey) }}
        </LegendItem>
        <LegendItem>
          <template #sample>
            <span :class="cn(legendFrameVariants({ variant: 'dormant' }), 'rounded-full')">
              <TypeIcon type="flow" size="xs" />
            </span>
          </template>
          {{ t("graphLegendDormant") }}
        </LegendItem>
        <LegendItem>
          <template #sample><span :class="legendFrameVariants({ variant: 'shared' })" /></template>
          {{ t("graphLegendShared") }}
        </LegendItem>
        <LegendItem>
          <template #sample>
            <span :class="legendFrameVariants({ variant: 'unresolved' })" />
          </template>
          {{ t("graphLegendUnresolved") }}
        </LegendItem>
      </LegendSection>
    </div>
    <div>
      <LegendSection :title="t('uiEdges')">
        <LegendItem v-for="style in EDGE_STYLES" :key="style">
          <template #sample><EdgeSwatch :edge-style="style" /></template>
          {{ t(EDGE_STYLE_LABEL_KEYS[style]) }}
        </LegendItem>
      </LegendSection>
    </div>
    <div>
      <LegendSection :title="t('graphLegendFrames')">
        <LegendItem>
          <template #sample>
            <span :class="legendFrameVariants({ variant: 'solution' })" />
          </template>
          {{ t("graphLegendSolution") }}
        </LegendItem>
        <LegendItem>
          <template #sample><span :class="legendFrameVariants({ variant: 'site' })" /></template>
          {{ t("typeSite") }}
        </LegendItem>
        <LegendItem>
          <template #sample><span :class="legendFrameVariants({ variant: 'group' })" /></template>
          {{ t("graphLegendGroup") }}
        </LegendItem>
        <LegendItem>
          <template #sample>
            <Badge variant="secondary" class="h-4 px-[5px] text-caption-xs">
              {{ t("graphEdgeCount", { count: 8 }) }}
            </Badge>
          </template>
          {{ t("graphLegendBundle") }}
        </LegendItem>
      </LegendSection>
      <LegendSection :title="t('graphLegendCompact')">
        <LegendItem>
          <template #sample><span :class="bar('flow', 'w-[22px]')" /></template>
          {{ t("typeFlow") }}
        </LegendItem>
        <LegendItem>
          <template #sample><span :class="bar('app', 'w-[22px]')" /></template>
          {{ t("typeApp") }}
        </LegendItem>
        <LegendItem>
          <template #sample><span :class="bar('list', 'w-3.5')" /></template>
          {{ t("graphLegendCompactList") }}
        </LegendItem>
      </LegendSection>
    </div>
    <div>
      <LegendSection :title="t('graphLegendFindings')">
        <LegendItem>
          <template #sample><SeverityMarker severity="critical" class="ring-0" /></template>
          {{ t("commonSeverityCritical") }}
        </LegendItem>
        <LegendItem>
          <template #sample><SeverityMarker severity="warning" class="ring-0" /></template>
          {{ t("commonSeverityWarning") }}
        </LegendItem>
        <LegendItem>
          <template #sample>
            <SeverityMarker severity="critical" variant="dot" class="ring-0" />
          </template>
          {{ t("graphLegendFindingDot") }}
        </LegendItem>
        <LegendItem>
          <template #sample><EdgeSwatch edge-style="trigger" highlighted /></template>
          {{ t("graphLegendSelectedPath") }}
        </LegendItem>
        <LegendItem>
          <template #sample><span :class="legendFrameVariants({ variant: 'ghost' })" /></template>
          {{ t("uiBackInChain") }}
        </LegendItem>
        <LegendItem>
          <template #sample><span :class="legendFrameVariants({ variant: 'end' })" /></template>
          {{ t("uiStartsNothing") }}
        </LegendItem>
      </LegendSection>
    </div>
  </div>
</template>
