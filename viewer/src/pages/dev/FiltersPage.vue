<script setup lang="ts">
import { useRoute } from "vue-router";
// Dev-only work bench (route /dev/filters); never part of a production build. The filter popover
// open over a canvas, the chips of the active filters, and the command palette.
// `?palette=<query>` opens the palette with that query instead; `&on=overview` then moves to the
// overview underneath it, so a screenshot shows the palette over a real page.
import { Search } from "@lucide/vue";
import { onMounted, ref } from "vue";

import { FilterPopover } from "@/components/filters/filter-popover";
import { useCommandSearch } from "@/composables/useCommandSearch";
import { useSearchPalette } from "@/composables/useSearchPalette";
import { FilterChips } from "@/components/filters/filter-chips";
import { useNavigation } from "@/composables/useNavigation";
import { useFilters } from "@/composables/useFilters";
import { Button } from "@/components/ui/button";
import AppLayout from "@/layouts/AppLayout.vue";
import { useT } from "@/composables/useT";

const t = useT();
const route = useRoute();
const navigation = useNavigation();
const { isOpen } = useSearchPalette();
const { query } = useCommandSearch();
const { isGroupShown, toggleGroup } = useFilters();

const preset = typeof route.query.palette === "string" ? route.query.palette : null;
const isFilterOpen = ref(preset === null);

// The state of the mockup: reads hidden, so there is a chip to show.
if (isGroupShown("reads")) toggleGroup("reads");

function openPalette() {
  isOpen.value = true;
}

onMounted(() => {
  if (preset === null) return;
  query.value = preset;
  openPalette();
  if (route.query.on === "overview") navigation.openOverview();
});
</script>

<template>
  <AppLayout>
    <template #actions>
      <FilterPopover v-model:open="isFilterOpen" />
    </template>
    <div class="absolute inset-0 bg-canvas">
      <Button variant="outline" class="m-6" @click="openPalette">
        <Search />
        {{ t("uiSearchLabel") }}
      </Button>
      <FilterChips class="absolute bottom-4 left-4" />
    </div>
  </AppLayout>
</template>
