<script setup lang="ts">
import type { GraphNode } from "@shared/types";

import { computed } from "vue";

import type { Finding } from "@/lib/graph";

import { KeyValueList, KeyValueItem } from "@/components/common/key-value-list";
import { TriggerClassBadges } from "@/components/entity/trigger-class-badges";
import { ConditionCode } from "@/components/entity/condition-code";
import { StateBadge } from "@/components/entity/state-badge";
import { useGraph } from "@/composables/useGraph";
import { EDGE_META, verbsOf } from "@/lib/meta";
import { useT } from "@/composables/useT";
import { siteLabel } from "@/lib/graph";

import { missingFactVariants } from ".";

/**
 * The facts a finding rests on. For a flow: its trigger and condition, and per kind what makes
 * it the finding (the write back, the missing caller, the state). For a list: where it should
 * be, or which solutions share it.
 */
const props = defineProps<{ finding: Finding }>();

const t = useT();
const { model } = useGraph();

const subject = computed(() => model.nodes.get(props.finding.nodes[0] ?? ""));
const target = computed(() => model.nodes.get(props.finding.nodes[1] ?? ""));
const isSelfTrigger = computed(
  () =>
    props.finding.kind === "unguardedSelfTrigger" || props.finding.kind === "guardedSelfTrigger",
);

/** The write verbs of a self-trigger as the trigger names them ("Ändern"). */
const rewrites = computed(() => verbsOf(props.finding.verbs ?? []));

const writes = computed(() =>
  (props.finding.verbs ?? [])
    .map((verb) =>
      t("findingsFactWriteValue", {
        verb: t(EDGE_META[verb].verbKey),
        target: target.value?.label ?? "",
      }),
    )
    .join(", "),
);

const siteOf = (node: GraphNode): undefined | string => siteLabel(model, node);
</script>

<template>
  <KeyValueList v-if="subject">
    <template v-if="subject.type === 'flow'">
      <KeyValueItem
        :label="t('findingsFactTrigger')"
        :value="subject.trigger?.label ?? t('uiTriggerUnknown')"
      />
      <KeyValueItem v-if="subject.trigger" :label="t('findingsFactCondition')">
        <span v-if="subject.trigger.conditions.length" class="flex flex-col items-start gap-1">
          <ConditionCode
            v-for="condition in subject.trigger.conditions"
            :key="condition"
            :code="condition"
          />
        </span>
        <span
          v-else
          :class="missingFactVariants({ alarming: finding.kind === 'unguardedSelfTrigger' })"
        >
          {{ t("findingsFactNone") }}
        </span>
      </KeyValueItem>
      <template v-if="isSelfTrigger && subject.trigger">
        <KeyValueItem :label="t('findingsFactRefires')">
          <TriggerClassBadges :on="subject.trigger.on" :highlight="rewrites" />
        </KeyValueItem>
        <KeyValueItem :label="t('findingsFactWrite')" :value="writes" />
        <KeyValueItem v-if="finding.actions?.length" :label="t('findingsFactAction')">
          <span class="font-mono text-caption">{{ finding.actions.join(", ") }}</span>
        </KeyValueItem>
      </template>
      <KeyValueItem v-if="finding.kind === 'deadTrigger'" :label="t('uiSecCalledBy')">
        <span :class="missingFactVariants({ alarming: false })">{{ t("findingsFactNone") }}</span>
      </KeyValueItem>
      <KeyValueItem v-if="finding.kind === 'disabledFlow'" :label="t('findingsFactState')">
        <StateBadge :state="subject.state" :managed="subject.managed" />
      </KeyValueItem>
    </template>

    <template v-else-if="finding.kind === 'unresolvedList'">
      <KeyValueItem :label="t('uiDetailListId')">
        <span class="font-mono text-caption">{{ subject.listId ?? subject.label }}</span>
      </KeyValueItem>
      <KeyValueItem v-if="subject.site" :label="t('uiDetailSite')" :value="subject.site" />
      <KeyValueItem :label="t('uiDetailEnvVar')">
        <span v-if="subject.envVar" class="font-mono text-caption">{{ subject.envVar }}</span>
        <span v-else :class="missingFactVariants({ alarming: false })">
          {{ t("findingsUnresolvedLiteral") }}
        </span>
      </KeyValueItem>
    </template>

    <template v-else>
      <KeyValueItem
        v-if="subject.type === 'list'"
        :label="t('typeSite')"
        :value="siteOf(subject) ?? t('uiWithoutSite')"
      />
      <!-- A shared list or table: who uses it, and how much. -->
      <KeyValueItem
        v-for="use in subject.usedBy ?? []"
        :key="use.solution"
        :label="use.solution"
        :value="t('findingsFactLinks', { count: use.links })"
      />
    </template>
  </KeyValueList>
</template>
