<script setup lang="ts">
import { Zap } from "@lucide/vue";
import { computed } from "vue";

import type { TranslationKey } from "@/composables/useT";
import type { Cascade } from "@/lib/graph";

import { AnswerHeading, AnswerCard } from "@/components/inspector/answer-card";
import { EmphasisText } from "@/components/common/emphasis-text";
import { VERB_LABEL_KEYS } from "@/lib/meta";
import { useT } from "@/composables/useT";
import { cascadePath } from "@/lib/graph";

import type { ImpactGuardVariants } from ".";

import { impactGuardVariants, GUARD_ICONS } from ".";
import PathStepper from "./PathStepper.vue";

const props = defineProps<{
  /** `cascade(model, id, verb)` for the changed list or table. */
  cascade: Cascade;
  /** The cascade item whose path the stepper shows; none chosen yet when absent. */
  item?: string;
}>();

const t = useT();

const verb = computed(() => t(VERB_LABEL_KEYS[props.cascade.verb]));
const summary = computed(() => props.cascade.summary);
const path = computed(() => (props.item ? cascadePath(props.cascade, props.item) : []));

interface Guard {
  tone: NonNullable<ImpactGuardVariants["tone"]>;
  key: TranslationKey;
  count: number;
}

/** Whether the chain can run forever: only where a restarted flow has no condition to stop it. */
const guard = computed((): Guard => {
  const { unguarded, restarted } = summary.value;
  if (unguarded.length > 0)
    return { tone: "critical", key: "inspectorImpactUnguarded", count: unguarded.length };
  if (restarted.length > 0)
    return { tone: "success", key: "inspectorImpactGuarded", count: restarted.length };
  return { tone: "success", key: "inspectorImpactSafe", count: 0 };
});
</script>

<template>
  <AnswerCard :title="t('inspectorQuestionImpact', { verb })" :icon="Zap">
    <p v-if="summary.direct === 0">{{ t("inspectorImpactNone", { verb }) }}</p>
    <template v-else>
      <p>
        <EmphasisText
          :text="t('inspectorImpactSummary', { count: summary.direct })"
          :values="{
            depth: t('inspectorStages', { count: summary.depth }),
            flows: t('inspectorFlows', { count: summary.flows }),
          }"
        />
      </p>
      <p :class="impactGuardVariants({ tone: guard.tone })">
        <component :is="GUARD_ICONS[guard.tone]" aria-hidden="true" />
        <EmphasisText :text="t(guard.key, { count: guard.count })" />
      </p>
      <p v-if="summary.truncated" class="text-muted-foreground">
        {{ t("inspectorImpactTruncated") }}
      </p>
      <div class="flex flex-col gap-2 border-t pt-2.5">
        <AnswerHeading
          :label="t('inspectorPath')"
          :note="path.length > 1 ? t('inspectorSteps', { count: path.length - 1 }) : undefined"
        />
        <PathStepper v-if="path.length > 0" :steps="path" :verb="cascade.verb" />
        <p v-else class="text-muted-foreground">{{ t("inspectorPathHint") }}</p>
      </div>
    </template>
  </AnswerCard>
</template>
