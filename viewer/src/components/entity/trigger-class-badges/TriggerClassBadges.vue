<script setup lang="ts">
import type { TriggerClass } from "@shared/types";
import type { HTMLAttributes } from "vue";

import { computed } from "vue";

import type { ImpactVerb } from "@/lib/meta";

import { VERB_LABEL_KEYS, TRIGGER_VERBS } from "@/lib/meta";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

import { triggerVerbVariants } from ".";

const props = defineProps<{
  on: TriggerClass;
  /** Verbs to stress, e.g. the write a self-triggering flow does to its own source. */
  highlight?: readonly ImpactVerb[];
  class?: HTMLAttributes["class"];
}>();

const t = useT();
const verbs = computed(() => TRIGGER_VERBS[props.on]);
</script>

<template>
  <span v-if="verbs.length" :class="cn('inline-flex flex-wrap gap-1', props.class)">
    <Badge
      v-for="verb in verbs"
      :key="verb"
      variant="outline"
      :class="triggerVerbVariants({ highlighted: highlight?.includes(verb) ?? false })"
    >
      {{ t(VERB_LABEL_KEYS[verb]) }}
    </Badge>
  </span>
</template>
