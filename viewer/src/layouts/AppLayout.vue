<script setup lang="ts">
/**
 * The chrome around every page: sidebar, topbar, the page itself, and an inspector that is only
 * there when the page gives it content. Full viewport height; only the page and the inspector
 * scroll, never the body.
 *
 * Slot contract (pages rely on it):
 * - default    — the page content; fills the remaining space, positioned relative, scrolls
 *                vertically when it is taller
 * - actions    — page actions on the right of the topbar (e.g. "Fokus beenden")
 * - inspector  — the inspector; when the slot is empty, there is no inspector column
 *
 * The page says how the sidebar starts: as a rail on the canvas views, which want the width,
 * expanded on the list pages (ListLayout). Each page mounts its own layout, so a page change
 * starts from that again.
 */
import { ref } from "vue";

import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/shell/app-sidebar";
import { AppTopbar } from "@/components/shell/app-topbar";
import { useGraph } from "@/composables/useGraph";

const props = withDefaults(defineProps<{ sidebar?: "expanded" | "rail" }>(), {
  sidebar: "rail",
});

const { brand } = useGraph();

const isSidebarOpen = ref(props.sidebar === "expanded");
</script>

<template>
  <SidebarProvider v-model:open="isSidebarOpen" class="h-svh min-h-0 overflow-hidden">
    <!-- The brand's band: chrome only, it never colours a node or an edge. -->
    <div
      v-if="brand.color"
      class="pointer-events-none fixed inset-x-0 top-0 z-20 h-0.75 bg-brand"
      aria-hidden="true"
    />
    <AppSidebar />
    <SidebarInset class="min-w-0 overflow-hidden">
      <AppTopbar>
        <template #actions>
          <slot name="actions" />
        </template>
      </AppTopbar>
      <div class="flex min-h-0 flex-1">
        <!-- A canvas fills it exactly; a list page that grows taller scrolls here. -->
        <div class="relative min-w-0 flex-1 overflow-y-auto">
          <slot />
        </div>
        <aside v-if="$slots.inspector" class="w-90 shrink-0 overflow-y-auto border-l bg-background">
          <slot name="inspector" />
        </aside>
      </div>
    </SidebarInset>
  </SidebarProvider>
</template>
