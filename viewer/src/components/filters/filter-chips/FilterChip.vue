<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { X } from "@lucide/vue";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/** One active filter: what it narrows to or leaves out (default slot), and a button that lifts it. */
const props = defineProps<{
  /** The button's accessible name: its icon alone does not say which filter it removes. */
  removeLabel: string;
  class?: HTMLAttributes["class"];
}>();

const emit = defineEmits<{ remove: [] }>();
</script>

<template>
  <Badge
    variant="outline"
    :class="cn('h-6.5 gap-1 rounded-full bg-background pr-1 pl-2.5 text-xs shadow-xs', props.class)"
  >
    <slot />
    <Button
      variant="ghost"
      size="icon-xs"
      class="size-5 rounded-full"
      :aria-label="removeLabel"
      @click="emit('remove')"
    >
      <X />
    </Button>
  </Badge>
</template>
