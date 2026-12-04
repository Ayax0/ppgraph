<script setup lang="ts">
/**
 * A list page (Befunde, Beziehungen) in the app chrome: the sidebar starts expanded, the page's
 * heading sits on top and the content fills the rest. Canvas pages use AppLayout directly.
 *
 * Slots: default (the content; it sizes itself in a column, e.g. `flex-1`), actions (topbar).
 */
import { PageHeader } from "@/components/common/page-header";

import AppLayout from "./AppLayout.vue";

defineProps<{
  title: string;
  description?: string;
}>();
</script>

<template>
  <AppLayout sidebar="expanded">
    <template #actions>
      <slot name="actions" />
    </template>
    <div class="absolute inset-0 flex flex-col">
      <PageHeader :title="title" :description="description" />
      <slot />
    </div>
  </AppLayout>
</template>
