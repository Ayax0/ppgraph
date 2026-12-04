<script setup lang="ts">
import { DiagramControls } from "@/components/diagram/diagram-controls";
import { InspectorPanel } from "@/components/inspector/inspector-panel";
import { OutsideCascadeNote } from "@/components/impact/outside-note";
import { FilterPopover } from "@/components/filters/filter-popover";
import { FocusExitButton } from "@/components/diagram/focus-exit";
import { DiagramView } from "@/components/diagram/diagram-view";
import { StageHeader } from "@/components/impact/stage-header";
import { ImpactQuestion } from "@/components/impact/question";
import { GraphCanvas } from "@/components/graph/graph-canvas";
import { DiagramBar } from "@/components/diagram/diagram-bar";
import { LensSwitch } from "@/components/impact/view-switch";
import { useCascadeDiagram } from "@/composables/diagram";
import AppLayout from "@/layouts/AppLayout.vue";

const {
  nodeId,
  name,
  hasCascade,
  nodes,
  edges,
  fitView,
  stages,
  viewport,
  width,
  outside,
  isInspectorOpen,
  inspector,
  closeInspector,
  revealStage,
  onNodeClick,
  onPaneClick,
  onToggle,
} = useCascadeDiagram();
</script>

<template>
  <AppLayout>
    <template #actions>
      <FilterPopover />
      <FocusExitButton :node-id="nodeId" />
    </template>
    <DiagramView>
      <GraphCanvas
        :nodes="nodes"
        :edges="edges"
        :fit-view="fitView"
        @node-click="onNodeClick"
        @pane-click="onPaneClick"
        @toggle="onToggle"
      >
        <template #overlay>
          <DiagramBar>
            <ImpactQuestion :node-id="nodeId" :name="name" />
            <template #end>
              <LensSwitch :node-id="nodeId" lens="cascade" :has-cascade="hasCascade" />
            </template>
          </DiagramBar>
          <StageHeader
            :columns="stages"
            :viewport="viewport"
            :width="width"
            @reveal="revealStage"
          />
        </template>
        <template #note>
          <OutsideCascadeNote :node-id="nodeId" :outside="outside" />
        </template>
        <template #controls>
          <DiagramControls />
        </template>
      </GraphCanvas>
    </DiagramView>
    <template v-if="isInspectorOpen" #inspector>
      <InspectorPanel :node-id="nodeId" :context="inspector" @close="closeInspector" />
    </template>
  </AppLayout>
</template>
