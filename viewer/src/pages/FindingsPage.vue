<script setup lang="ts">
import { FindingsView } from "@/components/findings/findings-view";
import ListLayout from "@/layouts/ListLayout.vue";
import { useT } from "@/composables/useT";

const t = useT();
</script>

<template>
  <ListLayout :title="t('shellFindings')" :description="t('findingsDescription')">
    <FindingsView />
  </ListLayout>
</template>
