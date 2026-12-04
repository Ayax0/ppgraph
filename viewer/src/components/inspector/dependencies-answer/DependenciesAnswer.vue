<script setup lang="ts">
import type { GraphNode } from "@shared/types";

import { LinkBroken, Layers } from "@lucide/vue";
import { computed } from "vue";

import type { TranslationKey } from "@/composables/useT";
import type { RoleMember, Role } from "@/lib/graph";

import { AnswerHeading, AnswerCard } from "@/components/inspector/answer-card";
import { groupBySolution, neighbourhood, isDataSource } from "@/lib/graph";
import { EmphasisText } from "@/components/common/emphasis-text";
import { EntityChip } from "@/components/entity/entity-chip";
import { useNavigation } from "@/composables/useNavigation";
import { IconTile } from "@/components/common/icon-tile";
import { InfoNote } from "@/components/common/info-note";
import { CountRow } from "@/components/common/count-row";
import { useGraph } from "@/composables/useGraph";
import { useT } from "@/composables/useT";
import { NODE_META } from "@/lib/meta";

/** What a rename breaks: everything that refers to the node, by what it does with it. */
const props = defineProps<{
  node: GraphNode;
}>();

const { model } = useGraph();
const navigation = useNavigation();
const t = useT();

/**
 * The roles whose members point at the node, and so break with its name, in the order the card
 * lists them: the writers first, they are most. What the node itself points at (its writes, the
 * flows it calls) keeps working.
 */
const REFERRER_ROLES: readonly (readonly [Role, TranslationKey])[] = [
  ["writers", "inspectorRoleWriters"],
  ["triggered", "inspectorRoleTriggered"],
  ["unclear", "inspectorRoleUnclear"],
  ["readers", "inspectorRoleReaders"],
  ["apps", "inspectorRoleApps"],
  ["callers", "inspectorRoleCallers"],
];

const around = computed(() => neighbourhood(model, props.node.id));

const sentence = computed(() => {
  const { flows, apps, solutions } = around.value?.references ?? {
    flows: 0,
    apps: 0,
    solutions: 0,
  };
  if (flows + apps === 0) return null;
  const values = {
    flows: t("countFlows", { count: flows }),
    apps: t("countApps", { count: apps }),
    solutions: t("commonSolutionCount", { count: solutions }),
    target: t(NODE_META[props.node.type].targetKey),
  };
  if (flows > 0 && apps > 0) return { text: t("inspectorRefersBoth"), values };
  if (flows > 0) return { text: t("inspectorRefersFlows", { count: flows }), values };
  return { text: t("inspectorRefersApps", { count: apps }), values };
});

/** "7 Flows", "1 App", or both for callers. */
function tally(members: readonly RoleMember[]): string {
  const flows = members.filter((member) => member.node.type === "flow").length;
  const apps = members.length - flows;
  const parts: string[] = [];
  if (flows > 0) parts.push(t("inspectorFlows", { count: flows }));
  if (apps > 0) parts.push(t("inspectorApps", { count: apps }));
  return parts.join(" · ");
}

const groups = computed(() =>
  REFERRER_ROLES.flatMap(([role, labelKey]) => {
    const group = around.value?.groups.find((candidate) => candidate.role === role);
    if (!group) return [];
    return {
      role: group.role,
      label: t(labelKey),
      note: tally(group.members),
      members: group.members,
      // Writers are many and spread over solutions: counted per solution, not listed one by one.
      bySolution: group.role === "writers" ? groupBySolution(model, group.members) : null,
    };
  }),
);

const isData = computed(() => isDataSource(props.node));
</script>

<template>
  <AnswerCard :title="t('inspectorQuestionRename')" :icon="LinkBroken">
    <p v-if="sentence"><EmphasisText :text="sentence.text" :values="sentence.values" /></p>
    <p v-else>{{ t("inspectorRefersNone") }}</p>

    <div v-for="group in groups" :key="group.role" class="flex flex-col gap-1.5">
      <AnswerHeading :label="group.label" :note="group.note" />
      <div v-if="group.bySolution" class="-mx-1.5 flex flex-col">
        <CountRow
          v-for="entry in group.bySolution"
          :key="entry.solution"
          :label="entry.solution || t('uiNoSolutionGroup')"
          :count="entry.members.length"
          emphasis="muted"
          class="h-6.5 text-body-sm"
          @click="navigation.openOverview(entry.solution, node.id)"
        >
          <template #icon>
            <IconTile><Layers /></IconTile>
          </template>
        </CountRow>
      </div>
      <div v-else class="flex flex-wrap gap-1">
        <EntityChip
          v-for="member in group.members"
          :key="member.node.id"
          :node="member.node"
          @click="navigation.select(member.node.id)"
        />
      </div>
    </div>

    <InfoNote v-if="isData" needs-new-data class="border-t pt-2.5">
      {{ t("inspectorRenameNote") }}
    </InfoNote>
  </AnswerCard>
</template>
