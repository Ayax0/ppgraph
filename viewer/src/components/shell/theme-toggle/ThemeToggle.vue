<script setup lang="ts">
import type { AcceptableValue } from "reka-ui";
import type { Component } from "vue";

import { Monitor, Moon, Sun } from "@lucide/vue";
import { computed } from "vue";

import type { ThemePreference } from "@/composables/useTheme";
import type { TranslationKey } from "@/composables/useT";

import { ToggleGroupItem, ToggleGroup } from "@/components/ui/toggle-group";
import { THEME_PREFERENCES, useTheme } from "@/composables/useTheme";
import { Button } from "@/components/ui/button";
import { useT } from "@/composables/useT";

defineProps<{
  /** One button that steps through the schemes, for the collapsed rail. */
  compact?: boolean;
}>();

const OPTIONS: Record<ThemePreference, { icon: Component; label: TranslationKey }> = {
  light: { icon: Sun, label: "shellThemeLight" },
  dark: { icon: Moon, label: "shellThemeDark" },
  auto: { icon: Monitor, label: "shellThemeAuto" },
};

const t = useT();
const { store } = useTheme();

const current = computed(() => OPTIONS[store.value]);

function select(value: AcceptableValue[] | AcceptableValue | undefined) {
  // A single toggle group reports `undefined` when the active item is pressed again; keep it.
  const preference = THEME_PREFERENCES.find((option) => option === value);
  if (preference) store.value = preference;
}

function step() {
  const next = (THEME_PREFERENCES.indexOf(store.value) + 1) % THEME_PREFERENCES.length;
  select(THEME_PREFERENCES[next]);
}
</script>

<template>
  <Button
    v-if="compact"
    variant="ghost"
    size="icon-sm"
    :aria-label="t('shellThemeIs', { mode: t(current.label) })"
    :title="t('shellThemeIs', { mode: t(current.label) })"
    @click="step"
  >
    <component :is="current.icon" />
  </Button>
  <ToggleGroup
    v-else
    type="single"
    size="sm"
    :spacing="0.5"
    :model-value="store"
    :aria-label="t('shellTheme')"
    class="rounded-lg bg-muted p-0.5"
    @update:model-value="select"
  >
    <ToggleGroupItem
      v-for="preference in THEME_PREFERENCES"
      :key="preference"
      :value="preference"
      :aria-label="t(OPTIONS[preference].label)"
      :title="t(OPTIONS[preference].label)"
      class="h-6 min-w-7 px-1.5 text-muted-foreground data-[state=on]:bg-segment-active data-[state=on]:text-foreground data-[state=on]:shadow-xs [&_svg:not([class*=size-])]:size-3.5"
    >
      <component :is="OPTIONS[preference].icon" />
    </ToggleGroupItem>
  </ToggleGroup>
</template>
