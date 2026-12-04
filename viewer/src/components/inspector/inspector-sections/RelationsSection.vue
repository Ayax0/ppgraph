<script setup lang="ts">
import type { GraphNode } from "@shared/types";

import { computed } from "vue";

import { SectionCollapsible } from "@/components/common/section-collapsible";
import { ConditionCode } from "@/components/entity/condition-code";
import { AnswerHeading } from "@/components/inspector/answer-card";
import { EntityChip } from "@/components/entity/entity-chip";
import { useNavigation } from "@/composables/useNavigation";
import { relationSections, nodeFacts } from "@/lib/graph";
import { EDGE_GROUP_META, EDGE_META } from "@/lib/meta";
import { useGraph } from "@/composables/useGraph";
import { useT } from "@/composables/useT";

/**
 * The node's relations, grouped by what they mean for the node (`relationSections`). Its count is
 * the one the canvas shows next to the node.
 */
const props = defineProps<{
  node: GraphNode;
}>();

const { model } = useGraph();
const navigation = useNavigation();
const t = useT();

const count = computed(() => nodeFacts(model, props.node.id).relations);

const sections = computed(() =>
  relationSections(model, props.node.id).flatMap((section) => {
    const meta = EDGE_GROUP_META[section.group];
    // Groups without a section title (a site's lists, mirrors) are no relation of the node.
    const titleKey = section.direction === "in" ? meta.inKey : meta.outKey;
    if (!titleKey) return [];
    return {
      key: `${section.group}|${section.direction}`,
      title: t(titleKey),
      isIncoming: section.direction === "in",
      entries: section.entries.map((entry) => ({
        node: entry.node,
        how: entry.kinds.map((kind) => t(EDGE_META[kind].verbKey)).join(" · "),
        conditions: [...new Set(entry.conditions)],
      })),
    };
  }),
);
</script>

<template>
  <SectionCollapsible v-if="sections.length > 0" :title="t('inspectorRelations')" :count="count">
    <div class="flex flex-col gap-3">
      <div v-for="section in sections" :key="section.key" class="flex flex-col gap-1.5">
        <AnswerHeading :label="section.title" :note="String(section.entries.length)" />
        <ul class="flex flex-col gap-1.5">
          <li v-for="entry in section.entries" :key="entry.node.id" class="flex flex-col gap-0.75">
            <!-- Read as a sentence: "PurchaseRequests triggert ▸" in, "ändert ▸ AuditTrail" out. -->
            <span v-if="section.isIncoming" class="flex flex-wrap items-center gap-1.5">
              <EntityChip :node="entry.node" @click="navigation.select(entry.node.id)" />
              <span class="text-caption text-muted-foreground">{{ entry.how }}</span>
            </span>
            <span v-else class="flex flex-wrap items-center gap-1.5">
              <span class="text-caption text-muted-foreground">{{ entry.how }}</span>
              <EntityChip :node="entry.node" @click="navigation.select(entry.node.id)" />
            </span>
            <span
              v-if="entry.conditions.length > 0"
              class="flex flex-wrap items-center gap-1 text-caption text-muted-foreground"
            >
              {{ t("uiOnlyIf") }}
              <ConditionCode
                v-for="condition in entry.conditions"
                :key="condition"
                :code="condition"
              />
            </span>
          </li>
        </ul>
      </div>
    </div>
  </SectionCollapsible>
</template>
