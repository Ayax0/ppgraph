<script setup lang="ts">
import type { HTMLAttributes, Component } from "vue";

import {
  EmptyDescription,
  EmptyContent,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Empty,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";

import type { EmptyStateVariants } from ".";

import { emptyStateVariants } from ".";

const props = defineProps<{
  icon?: Component;
  title: string;
  description?: string;
  size?: EmptyStateVariants["size"];
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <Empty :class="cn(emptyStateVariants({ size }), props.class)">
    <EmptyHeader>
      <EmptyMedia v-if="icon" variant="icon">
        <component :is="icon" aria-hidden="true" />
      </EmptyMedia>
      <EmptyTitle>{{ title }}</EmptyTitle>
      <EmptyDescription v-if="description">{{ description }}</EmptyDescription>
    </EmptyHeader>
    <!-- Actions: a button or link that gets the reader out of the empty state. -->
    <EmptyContent v-if="$slots.default">
      <slot />
    </EmptyContent>
  </Empty>
</template>
