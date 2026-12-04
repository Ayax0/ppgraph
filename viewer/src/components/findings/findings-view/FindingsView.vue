<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { MousePointerClick, ShieldCheck } from "@lucide/vue";
import { computed } from "vue";

import { FindingNotes, FindingList } from "@/components/findings/finding-list";
import { FindingDetail } from "@/components/findings/finding-detail";
import { EmptyState } from "@/components/common/empty-state";
import { useNavigation } from "@/composables/useNavigation";
import { useGraph } from "@/composables/useGraph";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

/** The findings page's body: every finding on the left, the one in the route on the right. */
const props = defineProps<{
  class?: HTMLAttributes["class"];
}>();

const t = useT();
const { model } = useGraph();
const navigation = useNavigation();

const selected = computed(() =>
  model.findings.find((finding) => finding.id === navigation.findingId.value),
);
</script>

<template>
  <div :class="cn('flex min-h-0 flex-1 border-t', props.class)">
    <div class="flex w-130 shrink-0 flex-col overflow-y-auto border-r px-2.5 py-2">
      <FindingList :findings="model.findings" :selected-id="selected?.id" />
      <FindingNotes class="mx-1 mt-auto pt-4" />
    </div>
    <section :aria-label="t('findingsDetail')" class="min-w-0 flex-1 overflow-y-auto px-6 py-5">
      <FindingDetail v-if="selected" :key="selected.id" :finding="selected" />
      <EmptyState
        v-else-if="!model.findings.length"
        :icon="ShieldCheck"
        :title="t('findingsNone')"
        :description="t('findingsNoneText')"
      />
      <EmptyState
        v-else
        :icon="MousePointerClick"
        :title="t('findingsPick')"
        :description="t('findingsPickText')"
      />
    </section>
  </div>
</template>
