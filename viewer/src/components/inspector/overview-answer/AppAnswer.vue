<script setup lang="ts">
import type { GraphNode } from "@shared/types";

import { LinkBroken } from "@lucide/vue";
import { computed } from "vue";

import type { Fact } from "@/components/inspector/answer-card";

import { AnswerCard, FactLine } from "@/components/inspector/answer-card";
import { QuestionLink } from "@/components/common/question-link";
import { useNavigation } from "@/composables/useNavigation";
import { useGraph } from "@/composables/useGraph";
import { useT } from "@/composables/useT";
import { nodeFacts } from "@/lib/graph";

/** An app on the overview: what it binds and calls, and what a rename would break. */
const props = defineProps<{
  node: GraphNode;
}>();

const { model } = useGraph();
const navigation = useNavigation();
const t = useT();

const facts = computed(() => {
  const { binds, calls } = nodeFacts(model, props.node.id);
  const list: Fact[] = [];
  if (binds > 0) list.push({ key: "inspectorFactBinds", count: binds });
  if (calls > 0) list.push({ key: "inspectorFactCalls", count: calls });
  return list.length > 0 ? list : [{ key: "inspectorFactNone" } satisfies Fact];
});
</script>

<template>
  <AnswerCard>
    <FactLine :facts="facts" />
    <div class="-mx-2 flex flex-col">
      <QuestionLink
        :icon="LinkBroken"
        :question="t('inspectorQuestionRename')"
        :hint="t('shellDependencies')"
        @click="navigation.openDependencies(node.id)"
      />
    </div>
  </AnswerCard>
</template>
