<script setup lang="ts">
import type { AcceptableValue } from "reka-ui";

import { ToggleGroupItem, ToggleGroup } from "@/components/ui/toggle-group";
import { useNavigation } from "@/composables/useNavigation";
import { VERB_LABEL_KEYS, IMPACT_VERBS } from "@/lib/meta";
import { useT } from "@/composables/useT";

import { segmentedVariants, segmentVariants } from ".";

/** Anlegen · Ändern · Löschen: which write the impact view follows. Changes the route. */
const props = defineProps<{ nodeId: string }>();

const t = useT();
const { verb, openImpact } = useNavigation();

function select(value: AcceptableValue[] | AcceptableValue | undefined) {
  // A single toggle group reports `undefined` when the active item is pressed again; keep it.
  const next = IMPACT_VERBS.find((option) => option === value);
  if (next) openImpact(props.nodeId, next);
}
</script>

<template>
  <ToggleGroup
    type="single"
    :spacing="0.5"
    :model-value="verb"
    :aria-label="t('impactVerbs')"
    :class="segmentedVariants()"
    @update:model-value="select"
  >
    <ToggleGroupItem
      v-for="option in IMPACT_VERBS"
      :key="option"
      :value="option"
      :class="segmentVariants()"
    >
      {{ t(VERB_LABEL_KEYS[option]) }}
    </ToggleGroupItem>
  </ToggleGroup>
</template>
