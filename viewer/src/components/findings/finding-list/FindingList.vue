<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { computed } from "vue";

import type { FindingEntry, Finding } from "@/lib/graph";

import { FindingSubjects, FindingMembers } from "@/components/findings/finding-subjects";
import { FindingRow } from "@/components/findings/finding-row";
import { SeverityDot } from "@/components/common/severity";
import { findingSections, NO_SOLUTION } from "@/lib/graph";
import { findingLocation } from "@/lib/navigation";
import { SEVERITY_META } from "@/lib/meta";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

/** The findings inbox: a section per severity, the kinds that come by the dozen folded. */
const props = defineProps<{
  findings: readonly Finding[];
  selectedId?: string;
  class?: HTMLAttributes["class"];
}>();

const t = useT();
const sections = computed(() => findingSections(props.findings));

/** A finding filed under several solutions (a shared list) names none. */
function solutionOf(finding: Finding): undefined | string {
  if (finding.solution === null) return undefined;
  return finding.solution === NO_SOLUTION ? t("uiNoSolutionGroup") : finding.solution;
}

function isActive(entry: Extract<FindingEntry, { type: "group" }>): boolean {
  return entry.findings.some((finding) => finding.id === props.selectedId);
}

/** A folded row opens the member that is selected, otherwise its first. */
function groupTarget(entry: Extract<FindingEntry, { type: "group" }>): string {
  const active = entry.findings.find((finding) => finding.id === props.selectedId);
  return (active ?? entry.findings[0])?.id ?? "";
}
</script>

<template>
  <div :class="cn('flex flex-col', props.class)" :aria-label="t('findingsList')" role="region">
    <section v-for="section in sections" :key="section.severity">
      <h2
        class="flex items-center gap-2 px-3.5 pt-3.5 pb-1 text-xs font-medium text-muted-foreground"
      >
        <SeverityDot :severity="section.severity" size="md" />
        {{ t(SEVERITY_META[section.severity].countKey, { count: section.count }) }}
      </h2>
      <ul class="flex flex-col">
        <template
          v-for="entry in section.entries"
          :key="entry.type === 'single' ? entry.finding.id : entry.kind"
        >
          <FindingRow
            v-if="entry.type === 'single'"
            :kind="entry.finding.kind"
            :to="findingLocation(entry.finding.id)"
            :aside="solutionOf(entry.finding)"
            :selected="entry.finding.id === selectedId"
          >
            <FindingSubjects :finding="entry.finding" />
          </FindingRow>
          <FindingRow
            v-else
            :kind="entry.kind"
            :to="findingLocation(groupTarget(entry))"
            :count="entry.findings.length"
            :selected="isActive(entry)"
          >
            <!-- Self-triggers with a condition are summed up in a sentence until one is open. -->
            <span v-if="entry.kind === 'guardedSelfTrigger'" class="text-muted-foreground">
              {{ t("findingsGuardedSelfTriggerGroup", { count: entry.findings.length }) }}
            </span>
            <FindingMembers
              v-if="entry.kind !== 'guardedSelfTrigger' || isActive(entry)"
              :findings="entry.findings"
              :selected-id="selectedId"
            />
          </FindingRow>
        </template>
      </ul>
    </section>
  </div>
</template>
