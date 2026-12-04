<script setup lang="ts">
import { EnvironmentToggle } from "@/components/overview/environment-toggle";
import { EnvironmentCard } from "@/components/overview/environment-card";
import { DiagramControls } from "@/components/diagram/diagram-controls";
import { InspectorPanel } from "@/components/inspector/inspector-panel";
import { FilterPopover } from "@/components/filters/filter-popover";
import { DiagramView } from "@/components/diagram/diagram-view";
import { GraphCanvas } from "@/components/graph/graph-canvas";
import { DiagramBar } from "@/components/diagram/diagram-bar";
import { useOverviewDiagram } from "@/composables/diagram";
import AppLayout from "@/layouts/AppLayout.vue";

const {
  nodes,
  edges,
  fitView,
  selectedId,
  isEnvironmentOpen,
  clearSelection,
  onNodeClick,
  onPaneClick,
  onLevelChange,
} = useOverviewDiagram();
</script>

<template>
  <AppLayout>
    <template #actions>
      <FilterPopover />
    </template>
    <DiagramView>
      <GraphCanvas
        :nodes="nodes"
        :edges="edges"
        :fit-view="fitView"
        @node-click="onNodeClick"
        @pane-click="onPaneClick"
        @level-change="onLevelChange"
      >
        <template #overlay>
          <DiagramBar v-if="isEnvironmentOpen">
            <EnvironmentCard @close="isEnvironmentOpen = false" />
          </DiagramBar>
        </template>
        <template #controls>
          <DiagramControls>
            <EnvironmentToggle v-model:open="isEnvironmentOpen" />
          </DiagramControls>
        </template>
      </GraphCanvas>
    </DiagramView>
    <template v-if="selectedId" #inspector>
      <InspectorPanel
        :node-id="selectedId"
        :context="{ view: 'overview' }"
        @close="clearSelection"
      />
    </template>
  </AppLayout>
</template>
