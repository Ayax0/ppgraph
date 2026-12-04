<script setup lang="ts">
defineProps<{
  label: string;
  /** Plain text; the default slot takes richer values (badges, chips, code). */
  value?: string | number;
}>();
</script>

<template>
  <!-- `contents`: the pair is grouped for the markup, but its cells sit in the list's grid. -->
  <div class="contents">
    <dt class="text-muted-foreground">{{ label }}</dt>
    <dd class="m-0 min-w-0 wrap-anywhere">
      <slot>{{ value }}</slot>
    </dd>
  </div>
</template>
