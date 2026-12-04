<script setup lang="ts">
import { EmphasisText } from "@/components/common/emphasis-text";
import { useT } from "@/composables/useT";

import { VerbSwitch } from "../view-switch";

/** "Was passiert bei [Anlegen · Ändern · Löschen] in **PurchaseRequests**?" */
defineProps<{
  nodeId: string;
  name: string;
}>();

const t = useT();
</script>

<template>
  <div class="flex items-center gap-2 text-body text-foreground">
    <span>{{ t("impactQuestionBefore") }}</span>
    <VerbSwitch :node-id="nodeId" />
    <EmphasisText :text="t('impactQuestionAfter')" :values="{ name }" />
  </div>
</template>
