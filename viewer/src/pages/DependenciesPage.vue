<script setup lang="ts">
import { DiagramControls } from "@/components/diagram/diagram-controls";
import { InspectorPanel } from "@/components/inspector/inspector-panel";
import { FilterPopover } from "@/components/filters/filter-popover";
import { FocusExitButton } from "@/components/diagram/focus-exit";
import { DiagramView } from "@/components/diagram/diagram-view";
import { GraphCanvas } from "@/components/graph/graph-canvas";
import { DiagramBar } from "@/components/diagram/diagram-bar";
import { FocusQuestion } from "@/components/impact/question";
import { LensSwitch } from "@/components/impact/view-switch";
import { useFocusDiagram } from "@/composables/diagram";
import AppLayout from "@/layouts/AppLayout.vue";

const {
  nodeId,
  name,
  hasCascade,
  nodes,
  edges,
  fitView,
  inspectedId,
  isInspectorOpen,
  closeInspector,
  onNodeClick,
  onPaneClick,
  onToggle,
} = useFocusDiagram();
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
            <FocusQuestion :name="name" />
            <template #end>
              <LensSwitch :node-id="nodeId" lens="neighbourhood" :has-cascade="hasCascade" />
            </template>
          </DiagramBar>
        </template>
        <template #controls>
          <DiagramControls />
        </template>
      </GraphCanvas>
    </DiagramView>
    <template v-if="isInspectorOpen" #inspector>
      <InspectorPanel
        :node-id="inspectedId"
        :context="{ view: 'dependencies' }"
        @close="closeInspector"
      />
    </template>
  </AppLayout>
</template>
