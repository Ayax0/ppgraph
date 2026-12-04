<script setup lang="ts">
import { CommandPalette } from "@/components/search/command-palette";
import { provideGraph } from "@/composables/useGraph";
import { useTheme } from "@/composables/useTheme";
import { useBrand } from "@/composables/useBrand";
import { readPayload } from "@/lib/payload";

provideGraph(readPayload());
useBrand();
// Applies the stored colour scheme before the first page renders, not when a toggle mounts.
useTheme();
</script>

<template>
  <RouterView />
  <!-- One palette for every page; it outlives a page change. -->
  <CommandPalette />
</template>
