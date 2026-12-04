<script setup lang="ts">
import type { GraphNode } from "@shared/types";

import { computed } from "vue";

import type { TranslationKey } from "@/composables/useT";

import { KeyValueItem, KeyValueList } from "@/components/common/key-value-list";
import { SectionCollapsible } from "@/components/common/section-collapsible";
import { StateBadge } from "@/components/entity/state-badge";
import { useGraph } from "@/composables/useGraph";
import { useT } from "@/composables/useT";

/** What the platform says about the object: ids, site, connectors — the things one copies. */
const props = defineProps<{
  node: GraphNode;
}>();

const { locale } = useGraph();
const t = useT();

const properties = computed(() => {
  const { node } = props;
  const list: { key: TranslationKey; value: string }[] = [];
  const add = (key: TranslationKey, value: undefined | number | string | null): void => {
    if (value === null || value === undefined || value === "") return;
    list.push({ key, value: typeof value === "number" ? value.toLocaleString(locale) : value });
  };
  add("uiDetailSite", node.type === "site" ? node.url : node.site);
  add("uiDetailListId", node.listId);
  add("uiDetailEntries", node.itemCount);
  add("uiDetailEnvVar", node.envVar);
  add("inspectorTrigger", node.trigger?.label);
  add("uiDetailConnectors", node.connectors?.join(", "));
  add("uiDetailSolution", node.solutionName ?? node.solution);
  add("uiDetailSource", node.source);
  add("uiDetailFlowId", node.flowId);
  add("uiDetailWorkflowId", node.workflowId);
  return list;
});

const isFlow = computed(() => props.node.type === "flow");
</script>

<template>
  <SectionCollapsible v-if="properties.length > 0 || isFlow" :title="t('uiSecTechnical')">
    <KeyValueList>
      <KeyValueItem v-if="isFlow" :label="t('inspectorState')">
        <StateBadge :state="node.state" :managed="node.managed" />
      </KeyValueItem>
      <KeyValueItem
        v-for="{ key, value } in properties"
        :key="key"
        :label="t(key)"
        :value="value"
      />
    </KeyValueList>
  </SectionCollapsible>
</template>
