<script setup lang="ts">
import type { ComponentPublicInstance, Component } from "vue";
import type { GraphNode } from "@shared/types";

import { RotateCcwClock, LinkBroken, SearchX, Layers, Search, Zap } from "@lucide/vue";
import { useTemplateRef, onUnmounted, computed, watch } from "vue";
import { useKeyModifier, unrefElement } from "@vueuse/core";

import type { SearchQuestion, SearchScope } from "@/composables/useCommandSearch";
import type { SearchGroupKey, SearchTarget } from "@/lib/graph";
import type { TranslationKey } from "@/composables/useT";

import {
  injectListboxRootContext,
  CommandShortcut,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useCommandSearch, SEARCH_SCOPES } from "@/composables/useCommandSearch";
import { TabsContent, TabsTrigger, TabsList, Tabs } from "@/components/ui/tabs";
import { EmphasisText } from "@/components/common/emphasis-text";
import { EmptyState } from "@/components/common/empty-state";
import { IconTile } from "@/components/common/icon-tile";
import { TypeIcon } from "@/components/entity/type-icon";
import { KbdGroup, Kbd } from "@/components/ui/kbd";
import { isDataSource } from "@/lib/graph";
import { useT } from "@/composables/useT";

import { SearchResult } from "../search-result";

const t = useT();
const { query, scope, groups, subject, questions, describe, open, openAnalysis, ask, reset } =
  useCommandSearch();
// Rendered inside the palette's listbox: it knows which option is highlighted.
const listbox = injectListboxRootContext();
const isShift = useKeyModifier("Shift");
// The bare CommandInput's root is its <input>.
const input = useTemplateRef<ComponentPublicInstance>("input");

const SCOPE_LABELS: Record<SearchScope, TranslationKey> = {
  all: "searchScopeAll",
  data: "searchScopeData",
  flows: "searchScopeFlows",
  apps: "searchScopeApps",
};
const GROUP_LABELS: Record<SearchGroupKey, TranslationKey> = {
  data: "searchGroupData",
  flows: "searchGroupFlows",
  apps: "searchGroupApps",
};
const MORE_LABELS: Record<SearchGroupKey, TranslationKey> = {
  data: "searchMoreData",
  flows: "searchMoreFlows",
  apps: "searchMoreApps",
};
const QUESTIONS: Record<SearchQuestion, { icon: Component; textKey: TranslationKey }> = {
  write: { icon: Zap, textKey: "searchAskWrite" },
  why: { icon: RotateCcwClock, textKey: "searchAskWhy" },
  rename: { icon: LinkBroken, textKey: "searchAskRename" },
};

function keyOf(target: SearchTarget): string {
  return target.kind === "node" ? `node:${target.node.id}` : `solution:${target.solution.id}`;
}

const targets = computed(() => {
  const byKey = new Map<string, SearchTarget>();
  for (const group of groups.value) {
    for (const hit of group.hits) byKey.set(keyOf(hit.target), hit.target);
  }
  return byKey;
});

const highlightedKey = computed(() => listbox.highlightedElement.value?.dataset.key ?? null);

/** The node ⇧↵ would analyse: the highlighted hit, when it is a node. */
const analysed = computed(() => {
  const target = highlightedKey.value ? targets.value.get(highlightedKey.value) : undefined;
  return target?.kind === "node" ? target.node : null;
});

const questionRows = computed(() => {
  const node = subject.value;
  if (!node) return [];
  return questions.value.map((question) => ({ question, node, ...QUESTIONS[question] }));
});

const isIdle = computed(() => query.value.trim() === "");

function analysisLabel(node: GraphNode): string {
  return t(isDataSource(node) ? "searchImpact" : "searchDependencies");
}

function choose(target: SearchTarget): void {
  if (isShift.value && target.kind === "node") openAnalysis(target.node);
  else open(target);
}

function selectScope(value: number | string): void {
  const chosen = SEARCH_SCOPES.find((key) => key === value);
  if (chosen) scope.value = chosen;
}

function expand(group: SearchGroupKey): void {
  scope.value = group;
}

// The best hit is always highlighted, so ↵ right after typing or switching scope opens it.
watch(groups, () => listbox.highlightFirstItem(), { immediate: true });
// Switching scope (a tab, "N weitere") hands the keyboard back to the query.
watch(scope, () => unrefElement(input)?.focus());
// The next time the palette opens, it starts empty.
onUnmounted(reset);
</script>

<template>
  <Tabs
    :model-value="scope"
    activation-mode="manual"
    class="min-w-0 flex-col gap-0"
    @update:model-value="selectScope"
  >
    <div class="flex h-13 items-center gap-2.5 border-b px-3.5">
      <Search class="size-4.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <CommandInput
        ref="input"
        v-model="query"
        variant="bare"
        auto-focus
        :aria-label="t('uiSearchLabel')"
        :placeholder="t('uiSearch')"
        class="h-full text-heading"
      />
      <TabsList class="h-7 p-0.5" :aria-label="t('searchScope')">
        <TabsTrigger
          v-for="key in SEARCH_SCOPES"
          :key="key"
          :value="key"
          class="h-6 px-2.5 text-xs"
        >
          {{ t(SCOPE_LABELS[key]) }}
        </TabsTrigger>
      </TabsList>
    </div>

    <TabsContent :value="scope" :tabindex="-1">
      <EmptyState
        v-if="isIdle"
        :icon="Search"
        :title="t('searchIdleTitle')"
        :description="t('searchIdleText')"
        size="compact"
      />
      <EmptyState
        v-else-if="groups.length === 0"
        :icon="SearchX"
        :title="t('searchEmptyTitle')"
        :description="t('searchEmptyText', { query: query.trim() })"
        size="compact"
      />
      <CommandList v-else class="max-h-[min(36rem,calc(100svh-15rem))] p-1.5">
        <CommandGroup v-for="group in groups" :key="group.key" class="p-0">
          <template #heading>
            <div
              class="flex justify-between px-2.5 pt-2 pb-1 text-caption font-medium text-muted-foreground"
            >
              <span>{{ t(GROUP_LABELS[group.key]) }}</span>
              <span class="tabular-nums">{{ group.total }}</span>
            </div>
          </template>
          <CommandItem
            v-for="hit in group.hits"
            :key="keyOf(hit.target)"
            :value="keyOf(hit.target)"
            :data-key="keyOf(hit.target)"
            class="h-10.5 gap-2.5 px-2.5 py-0"
            @select="choose(hit.target)"
          >
            <SearchResult :label="hit.label" :match="hit.match" :description="describe(hit.target)">
              <template #icon>
                <TypeIcon
                  v-if="hit.target.kind === 'node'"
                  :type="hit.target.node.type"
                  labelled
                  class="size-5.5 [&_svg]:size-4.5"
                />
                <IconTile v-else class="size-5.5 [&_svg]:size-3.5!">
                  <Layers aria-hidden="true" />
                </IconTile>
              </template>
            </SearchResult>
            <CommandShortcut class="flex items-center gap-1 tracking-normal">
              <template v-if="highlightedKey === keyOf(hit.target)">
                <span>{{ t("searchOpen") }}</span>
                <Kbd class="border bg-background">↵</Kbd>
                <template v-if="hit.target.kind === 'node'">
                  <span class="ml-2">{{ analysisLabel(hit.target.node) }}</span>
                  <KbdGroup>
                    <Kbd class="border bg-background">⇧</Kbd>
                    <Kbd class="border bg-background">↵</Kbd>
                  </KbdGroup>
                </template>
              </template>
            </CommandShortcut>
          </CommandItem>
          <CommandItem
            v-if="group.total > group.hits.length"
            :value="`more:${group.key}`"
            class="h-7.5 py-0 pl-10.5 text-xs text-muted-foreground"
            @select="expand(group.key)"
          >
            {{ t(MORE_LABELS[group.key], { count: group.total - group.hits.length }) }}
            <CommandShortcut />
          </CommandItem>
        </CommandGroup>

        <CommandGroup v-if="questionRows.length" class="p-0">
          <template #heading>
            <div class="px-2.5 pt-2 pb-1 text-caption font-medium text-muted-foreground">
              {{ t("searchGroupQuestions") }}
            </div>
          </template>
          <CommandItem
            v-for="row in questionRows"
            :key="row.question"
            :value="`ask:${row.question}`"
            class="h-9 gap-2.5 px-2.5 py-0 text-body"
            @select="ask(row.question, row.node)"
          >
            <span class="flex w-5.5 shrink-0 justify-center">
              <component :is="row.icon" aria-hidden="true" />
            </span>
            <EmphasisText
              :text="t(row.textKey)"
              :values="{ name: row.node.label }"
              class="truncate"
            />
            <CommandShortcut />
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </TabsContent>
  </Tabs>

  <div
    class="flex h-9.5 items-center gap-4 border-t px-3.5 text-caption text-muted-foreground"
    aria-hidden="true"
  >
    <span class="flex items-center gap-1">
      <KbdGroup><Kbd class="border">↑</Kbd><Kbd class="border">↓</Kbd></KbdGroup>
      {{ t("searchKeyNavigate") }}
    </span>
    <span class="flex items-center gap-1">
      <Kbd class="border">↵</Kbd>
      {{ t("searchOpen") }}
    </span>
    <span v-if="analysed" class="flex items-center gap-1">
      <KbdGroup><Kbd class="border">⇧</Kbd><Kbd class="border">↵</Kbd></KbdGroup>
      {{ t(isDataSource(analysed) ? "searchKeyImpact" : "searchKeyDependencies") }}
    </span>
    <span class="ml-auto flex items-center gap-1">
      <Kbd class="border">{{ t("searchKeyEscape") }}</Kbd>
      {{ t("searchKeyClose") }}
    </span>
  </div>
</template>
