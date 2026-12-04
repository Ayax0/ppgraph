<script setup lang="ts">
import type { NodeType } from "@shared/types";
import type { HTMLAttributes } from "vue";

import {
  ShieldExclamationPoint,
  RotateCcwClock,
  ChevronRight,
  LinkBroken,
  Layers,
  Zap,
  X,
} from "@lucide/vue";

import { SourcesStatus } from "@/components/shell/sources-status";
import { useSearchPalette } from "@/composables/useSearchPalette";
import { QuestionLink } from "@/components/common/question-link";
import { NODE_TYPES, SEVERITIES, NODE_META } from "@/lib/meta";
import { SeverityBadge } from "@/components/common/severity";
import { useNavigation } from "@/composables/useNavigation";
import { TypeIcon } from "@/components/entity/type-icon";
import { IconTile } from "@/components/common/icon-tile";
import { CountRow } from "@/components/common/count-row";
import { useGraph } from "@/composables/useGraph";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import { useT } from "@/composables/useT";
import { NO_SOLUTION } from "@/lib/graph";
import { cn } from "@/lib/utils";

import { environmentCardVariants } from ".";

/** The overview's card about the whole environment: what is in it, what is wrong, where to start. */
const props = defineProps<{
  class?: HTMLAttributes["class"];
}>();

const emit = defineEmits<{ close: [] }>();

const { graph, locale, model } = useGraph();
const navigation = useNavigation();
const palette = useSearchPalette();
const t = useT();

const name = t("shellEnvironment", {
  tenant: graph.tenant,
  environment: graph.environment.name ?? graph.environment.environmentId,
});
const scope = graph.scope?.length ? t("shellScope", { solutions: graph.scope.join(", ") }) : null;
const date = formatDateTime(graph.generatedAt, locale);
const solutionCount = model.solutions.filter((solution) => solution.id !== NO_SOLUTION).length;
const severities = SEVERITIES.filter((severity) => model.findingCounts[severity] > 0);

/**
 * The questions say what to pick. With a fitting node already selected they open its answer;
 * otherwise the search opens, which is where a node is picked by name.
 */
function ask(fits: readonly NodeType[], open: (id: string) => void): void {
  const id = navigation.selectedId.value;
  const type = id ? model.nodes.get(id)?.type : undefined;
  if (id && type && fits.includes(type)) open(id);
  else openSearch();
}

function openSearch(): void {
  palette.isOpen.value = true;
}
</script>

<template>
  <section
    :aria-label="t('inspectorEnvironment')"
    :class="cn(environmentCardVariants(), props.class)"
  >
    <div class="flex items-start gap-2">
      <div class="min-w-0">
        <h2 class="text-heading leading-5 font-semibold">{{ name }}</h2>
        <p v-if="scope" class="text-xs text-muted-foreground">{{ scope }}</p>
        <p class="text-xs text-muted-foreground">
          {{ t("shellGeneratedAt", { date }) }} ·
          {{ t("graphRelations", { count: model.relationCount }) }}
        </p>
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        class="-mt-1 -mr-1.5 ml-auto"
        :aria-label="t('inspectorEnvHide')"
        @click="emit('close')"
      >
        <X aria-hidden="true" />
      </Button>
    </div>

    <div class="flex flex-col">
      <CountRow :label="t('inspectorEnvSolutions')" :count="solutionCount">
        <template #icon>
          <IconTile><Layers /></IconTile>
        </template>
      </CountRow>
      <CountRow
        v-for="type in NODE_TYPES"
        :key="type"
        :label="t(NODE_META[type].pluralKey)"
        :note="
          type === 'flow' && model.disabledFlows > 0
            ? t('inspectorEnvDisabled', { count: model.disabledFlows })
            : undefined
        "
        :count="model.counts[type]"
      >
        <template #icon>
          <TypeIcon :type="type" size="md" />
        </template>
      </CountRow>
    </div>

    <button
      type="button"
      class="flex flex-col gap-1.5 rounded-lg border px-2.5 py-2 text-left text-body-sm outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
      @click="navigation.openFindings()"
    >
      <span class="flex items-center gap-2">
        <ShieldExclamationPoint class="size-3.75 shrink-0" aria-hidden="true" />
        <span class="font-medium">{{ t("shellFindings") }}</span>
        <span class="ml-auto flex items-center gap-0.5 text-xs text-muted-foreground">
          {{ t("inspectorEnvAllFindings") }}
          <ChevronRight class="size-3.5" aria-hidden="true" />
        </span>
      </span>
      <span v-if="severities.length > 0" class="flex flex-wrap gap-1.5">
        <SeverityBadge
          v-for="severity in severities"
          :key="severity"
          :severity="severity"
          :count="model.findingCounts[severity]"
        />
      </span>
      <span v-else class="text-muted-foreground">{{ t("inspectorEnvNoFindings") }}</span>
    </button>

    <div class="-mx-1.5 flex flex-col">
      <h3 class="px-1.5 pb-0.5 text-xs font-medium text-muted-foreground">
        {{ t("inspectorEnvQuestions") }}
      </h3>
      <QuestionLink
        :icon="Zap"
        :question="t('inspectorQuestionWrite')"
        :hint="t('inspectorEnvPickData')"
        @click="ask(['list', 'table'], navigation.openImpact)"
      />
      <QuestionLink
        :icon="LinkBroken"
        :question="t('inspectorQuestionRename')"
        :hint="t('inspectorEnvPickAny')"
        @click="ask(['list', 'table', 'flow', 'app'], navigation.openDependencies)"
      />
      <QuestionLink
        :icon="RotateCcwClock"
        :question="t('inspectorQuestionWhyRuns')"
        :hint="t('inspectorEnvPickFlow')"
        @click="openSearch"
      />
    </div>

    <!-- The date is in the header already. -->
    <SourcesStatus size="sm" class="border-t pt-2" />
  </section>
</template>
