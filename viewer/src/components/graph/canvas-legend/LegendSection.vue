<script setup lang="ts">
defineProps<{ title: string }>();
</script>

<template>
  <h3 class="mt-1.5 mb-0.5 text-caption font-medium text-muted-foreground">{{ title }}</h3>
  <ul>
    <slot />
  </ul>
</template>
