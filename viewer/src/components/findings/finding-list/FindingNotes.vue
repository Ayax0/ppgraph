<script setup lang="ts">
import type { GraphNode } from "@shared/types";
import type { HTMLAttributes } from "vue";

import { TriangleExclamationPoint, CircleCheck, CircleX } from "@lucide/vue";

import { SectionCollapsible } from "@/components/common/section-collapsible";
import { EntityChip } from "@/components/entity/entity-chip";
import { InfoNote } from "@/components/common/info-note";
import { overviewLocation } from "@/lib/navigation";
import { useGraph } from "@/composables/useGraph";
import { quietSources } from "@/lib/graph";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

/**
 * What is worth knowing under the findings but is none: the lists and tables nothing triggers
 * on, and how reading the environment went (its sources and the build's warnings).
 */
const props = defineProps<{ class?: HTMLAttributes["class"] }>();

const t = useT();
const { graph, model } = useGraph();

const quiet = quietSources(model).flatMap((id): GraphNode[] => {
  const node = model.nodes.get(id);
  return node ? [node] : [];
});
const sourcesRead = t("findingsSourcesRead", {
  ok: model.sourcesRead,
  count: graph.sources.length,
});
</script>

<template>
  <div :class="cn('flex flex-col', props.class)">
    <SectionCollapsible
      v-if="quiet.length"
      :title="t('findingsQuietSources', { count: quiet.length })"
    >
      <div class="flex flex-wrap gap-1.5 pl-5.75">
        <EntityChip
          v-for="node in quiet"
          :key="node.id"
          :node="node"
          :to="overviewLocation(null, node.id)"
        />
      </div>
    </SectionCollapsible>
    <SectionCollapsible :title="t('findingsReading')" :count="sourcesRead">
      <ul class="flex flex-col gap-1.5 pl-5.75 text-body-sm">
        <li v-for="source in graph.sources" :key="source.name" class="flex items-start gap-2">
          <CircleCheck
            v-if="source.ok"
            class="mt-px size-3.5 shrink-0 text-success"
            aria-hidden="true"
          />
          <CircleX
            v-else
            class="mt-px size-3.5 shrink-0 text-severity-critical"
            role="img"
            :aria-label="t('findingsSourceFailed')"
          />
          <span>{{ source.name }}</span>
          <span v-if="source.detail" class="text-muted-foreground">{{ source.detail }}</span>
        </li>
      </ul>
      <div v-if="graph.warnings.length" class="mt-3 flex flex-col gap-2 pl-5.75">
        <h3 class="text-xs font-medium text-muted-foreground">{{ t("uiUnresolved") }}</h3>
        <InfoNote v-for="warning in graph.warnings" :key="warning" :icon="TriangleExclamationPoint">
          {{ warning }}
        </InfoNote>
      </div>
    </SectionCollapsible>
  </div>
</template>
