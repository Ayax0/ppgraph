<script setup lang="ts">
import { CanvasControls } from "@/components/graph/canvas-controls";
import { FilterChips } from "@/components/filters/filter-chips";
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <CanvasControls><slot /></CanvasControls>
    <FilterChips />
  </div>
</template>
