<script setup lang="ts">
import type { GraphNode } from "@shared/types";

import { LinkBroken, Zap } from "@lucide/vue";
import { computed } from "vue";

import type { Fact } from "@/components/inspector/answer-card";

import { AnswerCard, FactLine } from "@/components/inspector/answer-card";
import { QuestionLink } from "@/components/common/question-link";
import { useNavigation } from "@/composables/useNavigation";
import { useGraph } from "@/composables/useGraph";
import { useT } from "@/composables/useT";
import { nodeFacts } from "@/lib/graph";

/** A list or table on the overview: what it sets off, and the two views that answer more. */
const props = defineProps<{
  node: GraphNode;
}>();

const { model } = useGraph();
const navigation = useNavigation();
const t = useT();

const facts = computed(() => {
  const { triggers, writers } = nodeFacts(model, props.node.id);
  const list: Fact[] = [
    triggers > 0 ? { key: "inspectorFactTriggers", count: triggers } : { key: "uiStartsNothing" },
  ];
  if (writers > 0) list.push({ key: "inspectorFactWriters", count: writers });
  return list;
});
</script>

<template>
  <AnswerCard>
    <FactLine :facts="facts" />
    <div class="-mx-2 flex flex-col">
      <QuestionLink
        :icon="Zap"
        :question="t('inspectorQuestionWrite')"
        :hint="t('shellImpact')"
        @click="navigation.openImpact(node.id)"
      />
      <QuestionLink
        :icon="LinkBroken"
        :question="t('inspectorQuestionRename')"
        :hint="t('shellDependencies')"
        @click="navigation.openDependencies(node.id)"
      />
    </div>
  </AnswerCard>
</template>
