<script setup lang="ts">
import type { NodeType } from "@shared/types";
import type { Component } from "vue";

import { X } from "@lucide/vue";
import { computed } from "vue";

import {
  PropertiesSection,
  FlowWritesSection,
  SolutionsSection,
  RelationsSection,
  CascadeSection,
} from "@/components/inspector/inspector-sections";
import {
  SiteAnswer,
  DataAnswer,
  FlowAnswer,
  AppAnswer,
} from "@/components/inspector/overview-answer";
import { DependenciesAnswer } from "@/components/inspector/dependencies-answer";
import { ImpactAnswer } from "@/components/inspector/impact-answer";
import { EntityHeader } from "@/components/entity/entity-header";
import { EmptyState } from "@/components/common/empty-state";
import { useGraph } from "@/composables/useGraph";
import { Button } from "@/components/ui/button";
import { isDataSource } from "@/lib/graph";
import { useT } from "@/composables/useT";

import type { InspectorContext } from ".";

import InspectorFindings from "./InspectorFindings.vue";
import InspectorActions from "./InspectorActions.vue";

const props = defineProps<{
  nodeId: string;
  context: InspectorContext;
}>();

const emit = defineEmits<{ close: [] }>();

const { model } = useGraph();
const t = useT();

interface TypeParts {
  /** The answer card on the overview. */
  answer: Component;
  /** Sections only this type has, above the common ones. */
  sections?: Component;
}

const TYPE_PARTS: Record<NodeType, TypeParts> = {
  list: { answer: DataAnswer },
  table: { answer: DataAnswer },
  flow: { answer: FlowAnswer, sections: FlowWritesSection },
  app: { answer: AppAnswer },
  site: { answer: SiteAnswer },
};

const node = computed(() => model.nodes.get(props.nodeId));
const parts = computed(() => (node.value ? TYPE_PARTS[node.value.type] : null));

/** The impact view asks about a write, which only a list or a table takes. */
const impact = computed(() => {
  const { context } = props;
  const current = node.value;
  if (context.view !== "impact" || !current || !isDataSource(current)) return null;
  return context;
});
</script>

<template>
  <section v-if="node && parts" :aria-label="node.label" class="flex flex-col">
    <div class="flex flex-col gap-3 px-4 pt-3.5">
      <EntityHeader :node="node">
        <template #actions>
          <Button
            variant="ghost"
            size="icon-sm"
            class="-mt-1 -mr-1.5"
            :aria-label="t('inspectorClose')"
            @click="emit('close')"
          >
            <X aria-hidden="true" />
          </Button>
        </template>
      </EntityHeader>
      <InspectorActions :node="node" :context="context" />
    </div>

    <div class="flex flex-col px-4 py-3">
      <div class="flex flex-col gap-3 pb-3">
        <InspectorFindings :node="node" />
        <ImpactAnswer v-if="impact" :cascade="impact.cascade" :item="impact.item" />
        <DependenciesAnswer v-else-if="context.view === 'dependencies'" :node="node" />
        <component :is="parts.answer" v-else :node="node" />
      </div>
      <component :is="parts.sections" v-if="parts.sections" :node="node" />
      <CascadeSection v-if="impact" :cascade="impact.cascade" />
      <RelationsSection :node="node" />
      <SolutionsSection :node="node" />
      <PropertiesSection :node="node" />
    </div>
  </section>
  <EmptyState v-else size="compact" :title="t('inspectorNotFound')" />
</template>
