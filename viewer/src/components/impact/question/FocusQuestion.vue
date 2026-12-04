<script setup lang="ts">
import { EmphasisText } from "@/components/common/emphasis-text";
import { useT } from "@/composables/useT";

/** "Was hängt an **Notifications**? nur direkte Nachbarn" */
defineProps<{ name: string }>();

const t = useT();
</script>

<template>
  <p class="flex h-8 items-center gap-2 text-body text-foreground">
    <EmphasisText :text="t('impactFocusQuestion')" :values="{ name }" />
    <span class="text-muted-foreground">{{ t("impactFocusDirect") }}</span>
  </p>
</template>
