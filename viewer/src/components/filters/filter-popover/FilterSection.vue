<script setup lang="ts">
import { useId } from "vue";

defineProps<{ title: string }>();

const id = useId();
</script>

<template>
  <div role="group" :aria-labelledby="id">
    <div :id="id" class="px-2 pt-1.5 pb-0.5 text-caption font-medium text-muted-foreground">
      {{ title }}
    </div>
    <slot />
  </div>
</template>
