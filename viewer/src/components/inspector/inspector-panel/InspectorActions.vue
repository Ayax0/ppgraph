<script setup lang="ts">
import type { GraphNode, NodeType } from "@shared/types";

import { ExternalLink, Focus, Check, Table, Copy } from "@lucide/vue";
import { useClipboard } from "@vueuse/core";
import { computed } from "vue";

import type { TranslationKey } from "@/composables/useT";

import { useNavigation } from "@/composables/useNavigation";
import { useGraph } from "@/composables/useGraph";
import { Button } from "@/components/ui/button";
import { useT } from "@/composables/useT";
import { siteLabel } from "@/lib/graph";

import type { InspectorContext } from ".";

const props = defineProps<{
  node: GraphNode;
  context: InspectorContext;
}>();

const { model } = useGraph();
const navigation = useNavigation();
const t = useT();
// `legacy`: the report is opened from disk, where the async clipboard may be refused.
const { copy, copied } = useClipboard({ legacy: true, copiedDuring: 1500 });

interface Link {
  href: string;
  key: TranslationKey;
}

interface Copyable {
  text: string;
  key: TranslationKey;
}

/** Where the platform shows the object. A list without a link of its own opens its site. */
const OPEN: Record<NodeType, (node: GraphNode) => Link | null> = {
  list: (node) => {
    if (node.url) return { href: node.url, key: "inspectorOpenList" };
    return node.site ? { href: node.site, key: "inspectorOpenSite" } : null;
  },
  site: (node) => (node.url ? { href: node.url, key: "inspectorOpenSite" } : null),
  table: portalLink,
  flow: portalLink,
  app: portalLink,
};

/**
 * What a maker pastes elsewhere: the path the report names a list or table by (also what to
 * search for in graph.md), a flow's id. An app or a site has its link instead.
 */
const COPY: Record<NodeType, (node: GraphNode) => Copyable | null> = {
  list: (node) => {
    const site = siteLabel(model, node);
    const text = site
      ? t("repSourceSharePoint", { site, list: node.label })
      : t("repSourceSharePointNoSite", { list: node.label });
    return { text, key: "inspectorCopyPath" };
  },
  table: (node) => ({
    text: t("repSourceDataverse", { table: node.label }),
    key: "inspectorCopyPath",
  }),
  flow: (node) => {
    if (node.workflowId) return { text: node.workflowId, key: "inspectorCopyWorkflowId" };
    return node.flowId ? { text: node.flowId, key: "inspectorCopyFlowId" } : null;
  },
  app: () => null,
  site: () => null,
};

function portalLink(node: GraphNode): Link | null {
  return node.url ? { href: node.url, key: "inspectorOpenPortal" } : null;
}

const link = computed(() => OPEN[props.node.type](props.node));
const copyable = computed(() => COPY[props.node.type](props.node));
</script>

<template>
  <div class="flex flex-wrap gap-1.5">
    <!-- What the view adds to the node: isolate it on the overview, list it in the table. -->
    <Button
      v-if="context.view === 'overview'"
      variant="outline"
      size="compact"
      @click="navigation.openDependencies(node.id)"
    >
      <Focus aria-hidden="true" />
      {{ t("inspectorIsolate") }}
    </Button>
    <Button
      v-if="context.view === 'dependencies'"
      variant="outline"
      size="compact"
      @click="navigation.openRelations()"
    >
      <Table aria-hidden="true" />
      {{ t("inspectorShowTable") }}
    </Button>
    <Button
      v-if="link"
      as="a"
      :href="link.href"
      target="_blank"
      rel="noopener"
      variant="outline"
      size="compact"
    >
      <ExternalLink aria-hidden="true" />
      {{ t(link.key) }}
    </Button>
    <Button v-if="copyable" variant="outline" size="compact" @click="copy(copyable.text)">
      <template v-if="copied">
        <Check aria-hidden="true" />
        {{ t("inspectorCopied") }}
      </template>
      <template v-else>
        <Copy aria-hidden="true" />
        {{ t(copyable.key) }}
      </template>
    </Button>
  </div>
</template>
