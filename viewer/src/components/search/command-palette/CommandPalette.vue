<script setup lang="ts">
import { useSearchPalette } from "@/composables/useSearchPalette";
import { CommandDialog } from "@/components/ui/command";
import { useT } from "@/composables/useT";

import PaletteBody from "./PaletteBody.vue";

const t = useT();
const { isOpen } = useSearchPalette();
</script>

<template>
  <!-- Mounted once (App.vue); Ctrl K / ⌘K and the search field in the top bar open it. -->
  <CommandDialog
    v-model:open="isOpen"
    :title="t('searchTitle')"
    :description="t('searchDescription')"
    class="top-23 gap-0 sm:max-w-160"
  >
    <PaletteBody />
  </CommandDialog>
</template>
