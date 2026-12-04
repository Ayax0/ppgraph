<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { Network, Zap } from "@lucide/vue";
import { RouterLink } from "vue-router";
import { computed } from "vue";

import type { Finding } from "@/lib/graph";

import { FindingDiagram } from "@/components/findings/finding-diagram";
import { overviewLocation, impactLocation } from "@/lib/navigation";
import { EntityHeader } from "@/components/entity/entity-header";
import { SeverityBadge } from "@/components/common/severity";
import { FINDING_META, verbsOf } from "@/lib/meta";
import { useGraph } from "@/composables/useGraph";
import { Button } from "@/components/ui/button";
import { isDataSource } from "@/lib/graph";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

import FindingFacts from "./FindingFacts.vue";

/**
 * One finding in full: what it is, the node it is about, why it matters, the picture, the facts,
 * what to do, and the way on — into the diagram, or to what a write there sets off.
 */
const props = defineProps<{
  finding: Finding;
  class?: HTMLAttributes["class"];
}>();

const t = useT();
const { model } = useGraph();

const meta = computed(() => FINDING_META[props.finding.kind]);
const subject = computed(() => model.nodes.get(props.finding.nodes[0] ?? ""));

const text = computed(() =>
  t(meta.value.textKey, { listId: subject.value?.listId ?? subject.value?.label ?? "" }),
);

/**
 * The list or table a write would start the trouble in: the one the finding names, otherwise
 * the one whose trigger starts its flow.
 */
const source = computed(() => {
  const named = props.finding.nodes
    .map((id) => model.nodes.get(id))
    .find((node) => node && isDataSource(node));
  if (named) return named;
  const trigger = model.incoming.get(subject.value?.id ?? "")?.find((e) => e.kind === "triggers");
  return trigger ? model.nodes.get(trigger.from) : undefined;
});

/** A self-trigger asks about its own write; anything else about a change. */
const verb = computed(() => verbsOf(props.finding.verbs ?? [])[0] ?? "update");
</script>

<template>
  <!-- `@container`: facts and remedy sit side by side once this pane, not the window, is wide. -->
  <article v-if="subject" :class="cn('@container flex flex-col gap-4', props.class)">
    <div class="flex items-center gap-2">
      <SeverityBadge :severity="finding.severity" />
      <span class="text-body-sm text-muted-foreground">{{ t(meta.titleKey) }}</span>
    </div>
    <EntityHeader :node="subject" size="lg" />
    <p class="max-w-155 text-body-lg leading-[1.55]">{{ text }}</p>
    <FindingDiagram :finding="finding" />
    <div class="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
      <div class="rounded-lg border border-surface-border bg-card px-3.5 py-3">
        <FindingFacts :finding="finding" />
      </div>
      <div
        class="flex flex-col gap-1.5 rounded-lg border border-surface-border bg-card px-3.5 py-3 text-body-sm"
      >
        <h3 class="text-body font-semibold">{{ t("findingsRemedy") }}</h3>
        <p class="leading-normal text-muted-foreground">{{ t(meta.remedyKey) }}</p>
      </div>
    </div>
    <div class="flex flex-wrap gap-2">
      <Button as-child size="sm">
        <RouterLink :to="overviewLocation(null, subject.id)">
          <Network aria-hidden="true" />
          {{ t("findingsShowInDiagram") }}
        </RouterLink>
      </Button>
      <Button v-if="source" as-child size="sm" variant="outline">
        <RouterLink :to="impactLocation(source.id, verb)">
          <Zap aria-hidden="true" />
          {{ t("findingsAskImpact", { name: source.label }) }}
        </RouterLink>
      </Button>
    </div>
  </article>
</template>
