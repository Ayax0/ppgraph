<script setup lang="ts">
import { HistoryButtons } from "@/components/shell/history-buttons";
import { SearchTrigger } from "@/components/shell/search-trigger";
import { AppBreadcrumb } from "@/components/shell/app-breadcrumb";
import { Separator } from "@/components/ui/separator";
import { useGraph } from "@/composables/useGraph";

const { brand } = useGraph();
</script>

<template>
  <header class="flex h-14 shrink-0 items-center gap-2.5 border-b bg-background px-3">
    <HistoryButtons />
    <Separator orientation="vertical" class="h-4 data-[orientation=vertical]:self-center" />
    <template v-if="brand.title">
      <span class="text-sm font-semibold whitespace-nowrap">{{ brand.title }}</span>
      <Separator orientation="vertical" class="h-4 data-[orientation=vertical]:self-center" />
    </template>
    <AppBreadcrumb />
    <div class="ml-auto flex shrink-0 items-center gap-2.5">
      <!-- Page actions, such as "Filter" and "Fokus beenden". -->
      <slot name="actions" />
      <SearchTrigger />
    </div>
  </header>
</template>
