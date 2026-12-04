<script setup lang="ts">
import { X } from "@lucide/vue";

import { useNavigation } from "@/composables/useNavigation";
import { Button } from "@/components/ui/button";
import { useT } from "@/composables/useT";

/** Leaves a focus view for the overview, with the node it was about still selected. */
const props = defineProps<{ nodeId: string }>();

const t = useT();
const { openOverview } = useNavigation();
</script>

<template>
  <Button variant="outline" size="sm" @click="openOverview(null, props.nodeId)">
    <X />
    {{ t("impactExitFocus") }}
  </Button>
</template>
