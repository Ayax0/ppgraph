<script setup lang="ts">
import type { GraphNode } from "@shared/types";

import { RotateCcwClock } from "@lucide/vue";
import { computed } from "vue";

import { KeyValueItem, KeyValueList } from "@/components/common/key-value-list";
import { TriggerClassBadges } from "@/components/entity/trigger-class-badges";
import { ConditionCode } from "@/components/entity/condition-code";
import { AnswerCard } from "@/components/inspector/answer-card";
import { EntityChip } from "@/components/entity/entity-chip";
import { useNavigation } from "@/composables/useNavigation";
import { useGraph } from "@/composables/useGraph";
import { neighbourhood } from "@/lib/graph";
import { TRIGGER_VERBS } from "@/lib/meta";
import { useT } from "@/composables/useT";

/** A flow on the overview: why it runs — what starts it, on which writes, and who calls it. */
const props = defineProps<{
  node: GraphNode;
}>();

const { model } = useGraph();
const navigation = useNavigation();
const t = useT();

const groups = computed(() => neighbourhood(model, props.node.id)?.groups ?? []);
const startedBy = computed(() => groups.value.find((group) => group.role === "startedBy"));
const callers = computed(() => groups.value.find((group) => group.role === "callers"));

const trigger = computed(() => props.node.trigger ?? null);
const firesOn = computed(() =>
  trigger.value ? TRIGGER_VERBS[trigger.value.on].length > 0 : false,
);
// A PowerApps trigger without a caller is a flow nothing can start; any other trigger starts it.
const noCallers = computed(() =>
  trigger.value?.kind === "app" ? "inspectorCallersMissing" : "inspectorCallersNone",
);
</script>

<template>
  <AnswerCard :title="t('inspectorQuestionWhyRuns')" :icon="RotateCcwClock">
    <KeyValueList label-width="narrow" class="items-center">
      <KeyValueItem v-if="startedBy" :label="t('uiSecStartedBy')">
        <span class="flex flex-wrap gap-1">
          <EntityChip
            v-for="member in startedBy.members"
            :key="member.node.id"
            :node="member.node"
            @click="navigation.select(member.node.id)"
          />
        </span>
      </KeyValueItem>
      <KeyValueItem
        :label="t('inspectorTrigger')"
        :value="trigger?.label ?? t('uiTriggerUnknown')"
      />
      <KeyValueItem v-if="trigger?.conditions.length" :label="t('uiOnlyIf')">
        <span class="flex flex-col items-start gap-1">
          <ConditionCode
            v-for="condition in trigger.conditions"
            :key="condition"
            :code="condition"
          />
        </span>
      </KeyValueItem>
      <KeyValueItem v-if="trigger && firesOn" :label="t('inspectorFiresOn')">
        <TriggerClassBadges :on="trigger.on" />
      </KeyValueItem>
      <KeyValueItem :label="t('uiSecCalledBy')">
        <span v-if="callers" class="flex flex-wrap gap-1">
          <EntityChip
            v-for="member in callers.members"
            :key="member.node.id"
            :node="member.node"
            @click="navigation.select(member.node.id)"
          />
        </span>
        <span v-else class="text-muted-foreground">{{ t(noCallers) }}</span>
      </KeyValueItem>
    </KeyValueList>
  </AnswerCard>
</template>
