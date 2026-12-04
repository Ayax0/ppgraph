<script setup lang="ts">
import { Search } from "@lucide/vue";

import { useSearchPalette, isApplePlatform } from "@/composables/useSearchPalette";
import { KbdGroup, Kbd } from "@/components/ui/kbd";
import { Button } from "@/components/ui/button";
import { useT } from "@/composables/useT";

const t = useT();
const { isOpen } = useSearchPalette();

function open() {
  isOpen.value = true;
}
</script>

<template>
  <Button
    variant="outline"
    class="h-8 w-60 justify-start gap-2 pr-2 pl-2.5 font-normal text-muted-foreground"
    aria-haspopup="dialog"
    :aria-label="t('uiSearchLabel')"
    :aria-keyshortcuts="isApplePlatform ? 'Meta+K' : 'Control+K'"
    @click="open"
  >
    <Search />
    <span class="min-w-0 flex-1 truncate text-left">{{ t("uiSearch") }}</span>
    <KbdGroup>
      <Kbd>{{ isApplePlatform ? "⌘" : t("shellKeyCtrl") }}</Kbd>
      <Kbd>K</Kbd>
    </KbdGroup>
  </Button>
</template>
