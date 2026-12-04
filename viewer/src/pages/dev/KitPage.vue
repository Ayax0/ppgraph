<script setup lang="ts">
// Dev-only work bench (route /dev/kit); never part of a production build. Every kit component in
// every variant, on real nodes of the sample report, once in the current theme and once dark.
// Section titles are component names, not wording, so they are not in a catalogue.
import type { GraphNode } from "@shared/types";

import { FolderSearch, Lightbulb, Zap } from "@lucide/vue";
import { ref } from "vue";

import type { ViewEdgeKind } from "@/lib/meta";

import { KeyValueItem, KeyValueList } from "@/components/common/key-value-list";
import { TriggerClassBadges } from "@/components/entity/trigger-class-badges";
import { SolutionCountBadge } from "@/components/entity/solution-count-badge";
import { SectionCollapsible } from "@/components/common/section-collapsible";
import { SeverityBadge, SeverityDot } from "@/components/common/severity";
import { NODE_TYPES, SEVERITIES, NODE_META, EDGE_META } from "@/lib/meta";
import { overviewLocation, findingLocation } from "@/lib/navigation";
import { HistoryButtons } from "@/components/shell/history-buttons";
import { ConditionCode } from "@/components/entity/condition-code";
import { RelationBadge } from "@/components/entity/relation-badge";
import { SourcesStatus } from "@/components/shell/sources-status";
import { SearchTrigger } from "@/components/shell/search-trigger";
import { EntityHeader } from "@/components/entity/entity-header";
import { QuestionLink } from "@/components/common/question-link";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { EntityChip } from "@/components/entity/entity-chip";
import { StateBadge } from "@/components/entity/state-badge";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { BrandMark } from "@/components/shell/brand-mark";
import { IconTile } from "@/components/common/icon-tile";
import { InfoNote } from "@/components/common/info-note";
import { CountRow } from "@/components/common/count-row";
import { TypeIcon } from "@/components/entity/type-icon";
import { useGraph } from "@/composables/useGraph";
import { useT } from "@/composables/useT";

const { graph, model } = useGraph();
const t = useT();

function sample(predicate: (node: GraphNode) => boolean): GraphNode {
  const node = graph.nodes.find(predicate);
  if (!node) throw new Error("The sample report lacks a node this bench shows.");
  return node;
}

const shared = sample((node) => node.type === "list" && (node.solutions?.length ?? 0) > 1);
const unresolved = sample((node) => node.type === "list" && node.resolved === false);
const disabled = sample((node) => node.state === "disabled");
const guarded = sample((node) => (node.trigger?.conditions.length ?? 0) > 1);
const app = sample((node) => node.type === "app");
const table = sample((node) => node.type === "table");
const site = sample((node) => node.type === "site");
const conditions = guarded.trigger?.conditions ?? [];

const isEdgeKind = (kind: string): kind is ViewEdgeKind => kind in EDGE_META;
const relationKinds = Object.keys(EDGE_META).filter(isEdgeKind);
const clicks = ref(0);
const isSectionOpen = ref(true);
</script>

<template>
  <div class="grid h-svh grid-cols-2 overflow-y-auto">
    <div
      v-for="theme in ['', 'dark']"
      :key="theme"
      :class="theme"
      class="flex flex-col gap-8 bg-background p-6 text-foreground"
    >
      <section class="flex flex-col gap-3">
        <h2 class="font-mono text-xs text-muted-foreground">EntityChip</h2>
        <div class="flex flex-wrap items-center gap-1.5">
          <EntityChip :node="shared" :count="shared.solutions?.length" />
          <EntityChip :node="guarded" />
          <EntityChip :node="app" />
          <EntityChip :node="table" />
          <EntityChip :node="site" />
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <EntityChip :node="shared" selected />
          <EntityChip :node="unresolved" />
          <EntityChip :node="unresolved" selected />
          <EntityChip :node="disabled" />
          <EntityChip :node="guarded" @click="clicks++" />
          <EntityChip :node="table" :to="overviewLocation(null, table.id)" />
          <span class="font-mono text-xs text-muted-foreground">clicks: {{ clicks }}</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <EntityChip :node="unresolved" show-name />
          <EntityChip :node="table" appearance="plain" />
          <EntityChip :node="disabled" appearance="plain" />
          <EntityChip :node="unresolved" appearance="plain" />
          <EntityChip :node="unresolved" appearance="plain" show-name />
        </div>
      </section>

      <section class="flex flex-col gap-4">
        <h2 class="font-mono text-xs text-muted-foreground">EntityHeader</h2>
        <EntityHeader :node="shared" />
        <EntityHeader :node="guarded" />
        <EntityHeader :node="disabled" size="lg" />
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-mono text-xs text-muted-foreground">RelationBadge</h2>
        <div class="flex flex-wrap gap-1.5">
          <RelationBadge v-for="kind in relationKinds" :key="kind" :kind="kind" />
        </div>
        <div class="flex flex-wrap gap-3">
          <RelationBadge
            v-for="kind in relationKinds"
            :key="kind"
            :kind="kind"
            appearance="plain"
          />
        </div>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="font-mono text-xs text-muted-foreground">ConditionCode</h2>
        <p class="text-xs text-muted-foreground">
          {{ t("uiOnlyIf") }}
          <ConditionCode v-for="code in conditions" :key="code" :code="code" class="mr-1" />
        </p>
        <ConditionCode :code="conditions.join(' && ')" layout="block" />
        <ConditionCode :code="conditions.join(' && ')" overflow="truncate" class="w-48" />
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="font-mono text-xs text-muted-foreground">StateBadge · SolutionCountBadge</h2>
        <div class="flex flex-wrap items-center gap-1.5">
          <StateBadge state="enabled" />
          <StateBadge state="disabled" />
          <StateBadge :state="null" />
          <StateBadge state="enabled" managed />
          <SolutionCountBadge :count="2" />
          <SolutionCountBadge :count="5" />
        </div>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="font-mono text-xs text-muted-foreground">TriggerClassBadges</h2>
        <div class="flex flex-wrap items-center gap-4">
          <TriggerClassBadges on="createOrUpdate" />
          <TriggerClassBadges on="createOrUpdate" :highlight="['update']" />
          <TriggerClassBadges on="anyChange" />
          <TriggerClassBadges on="delete" />
          <TriggerClassBadges on="schedule" />
        </div>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="font-mono text-xs text-muted-foreground">SeverityBadge · SeverityDot</h2>
        <div class="flex flex-wrap items-center gap-1.5">
          <SeverityBadge v-for="severity in SEVERITIES" :key="severity" :severity="severity" />
          <SeverityBadge
            v-for="severity in SEVERITIES"
            :key="`${severity}-count`"
            :severity="severity"
            :count="2"
          />
          <SeverityBadge severity="critical" :count="1" size="sm" />
          <SeverityDot
            v-for="severity in SEVERITIES"
            :key="severity"
            :severity="severity"
            labelled
          />
          <SeverityDot severity="critical" size="md" />
        </div>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="font-mono text-xs text-muted-foreground">IconTile</h2>
        <div class="flex flex-wrap items-center gap-2">
          <IconTile size="xs">PR</IconTile>
          <IconTile size="sm"><FolderSearch /></IconTile>
          <IconTile tone="muted" size="md"><Zap /></IconTile>
          <IconTile tone="critical" size="lg"><Zap /></IconTile>
          <IconTile tone="warning" size="lg"><Zap /></IconTile>
          <IconTile tone="info" size="lg"><Lightbulb /></IconTile>
        </div>
      </section>

      <section class="flex max-w-80 flex-col gap-2">
        <h2 class="font-mono text-xs text-muted-foreground">CountRow</h2>
        <div class="flex flex-col">
          <CountRow :label="t('shellGroupSolutions')" :count="model.solutions.length">
            <template #icon
              ><IconTile><FolderSearch /></IconTile
            ></template>
          </CountRow>
          <CountRow
            v-for="type in NODE_TYPES"
            :key="type"
            :label="t(NODE_META[type].labelKey)"
            :note="type === 'flow' ? t('stateDisabled') : undefined"
            :count="model.counts[type]"
          >
            <template #icon><TypeIcon :type="type" size="md" /></template>
          </CountRow>
        </div>
        <div class="-mx-1.5 flex flex-col">
          <CountRow
            v-for="solution in model.solutions"
            :key="solution.id"
            :label="solution.name"
            :count="solution.nodeCount"
            emphasis="muted"
            @click="clicks++"
          >
            <template #icon
              ><IconTile size="xs">{{ solution.abbreviation }}</IconTile></template
            >
          </CountRow>
        </div>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="font-mono text-xs text-muted-foreground">KeyValueList</h2>
        <KeyValueList class="rounded-lg border px-3.5 py-3">
          <KeyValueItem :label="t('uiSecStartedBy')">
            <EntityChip :node="shared" />
          </KeyValueItem>
          <KeyValueItem :label="t('uiDetailSolution')" :value="guarded.solutionName ?? ''" />
          <KeyValueItem :label="t('uiOnlyIf')">
            <ConditionCode v-for="code in conditions" :key="code" :code="code" class="mr-1" />
          </KeyValueItem>
          <KeyValueItem :label="t('verbTriggers')">
            <TriggerClassBadges on="createOrUpdate" :highlight="['update']" />
          </KeyValueItem>
          <KeyValueItem :label="t('uiDetailWorkflowId')" :value="guarded.workflowId ?? ''" />
        </KeyValueList>
        <KeyValueList label-width="narrow">
          <KeyValueItem :label="t('uiDetailEntries')" :value="42" />
        </KeyValueList>
      </section>

      <section class="flex flex-col">
        <h2 class="mb-2 font-mono text-xs text-muted-foreground">SectionCollapsible</h2>
        <SectionCollapsible v-model:open="isSectionOpen" :title="t('uiSecWritesTo')" :count="2">
          <div class="flex flex-wrap gap-1.5">
            <RelationBadge kind="creates" appearance="plain" />
            <EntityChip :node="shared" />
          </div>
        </SectionCollapsible>
        <SectionCollapsible :title="t('uiSecCascade')" count="13 Flows" />
        <SectionCollapsible :title="t('uiSecTechnical')" />
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="font-mono text-xs text-muted-foreground">InfoNote · QuestionLink</h2>
        <InfoNote needs-new-data>{{ t("uiUnresolvedNoVar") }}</InfoNote>
        <InfoNote>{{ t("uiNoTriggerHere") }}</InfoNote>
        <div class="-mx-1.5 flex max-w-80 flex-col">
          <QuestionLink
            :icon="Zap"
            :question="t('uiSecCascade')"
            :hint="t('typeList')"
            @click="clicks++"
          />
          <QuestionLink :icon="Lightbulb" :question="t('uiSecStartedBy')" :to="findingLocation()" />
        </div>
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="font-mono text-xs text-muted-foreground">PageHeader · EmptyState</h2>
        <div class="rounded-lg border">
          <PageHeader :title="t('shellFindings')" :description="t('uiSelfTriggerIntro')" />
          <EmptyState
            :icon="FolderSearch"
            :title="t('uiStartsNothing')"
            :description="t('uiNoTriggerHere')"
            size="compact"
          />
        </div>
        <EmptyState
          :icon="FolderSearch"
          :title="t('uiStartsNothing')"
          :description="t('uiNoTriggerHere')"
        >
          <span class="text-xs text-muted-foreground">actions slot</span>
        </EmptyState>
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="font-mono text-xs text-muted-foreground">Shell parts</h2>
        <div class="flex flex-wrap items-center gap-4">
          <BrandMark />
          <SourcesStatus />
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <HistoryButtons />
          <SearchTrigger />
          <ThemeToggle />
          <ThemeToggle compact />
        </div>
      </section>
    </div>
  </div>
</template>
