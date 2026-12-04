<script setup lang="ts">
import type { NodeType } from "@shared/types";
import type { HTMLAttributes } from "vue";

import { computed } from "vue";

import { useT } from "@/composables/useT";
import { NODE_META } from "@/lib/meta";
import { cn } from "@/lib/utils";

import type { TypeIconVariants } from ".";

import { typeIconVariants } from ".";

const props = defineProps<{
  type: NodeType;
  size?: TypeIconVariants["size"];
  /** Announce the type ("SharePoint list"); off when a label next to it already says it. */
  labelled?: boolean;
  class?: HTMLAttributes["class"];
}>();

const t = useT();
const meta = computed(() => NODE_META[props.type]);
</script>

<template>
  <span
    :class="cn(typeIconVariants({ size }), props.class)"
    :role="labelled ? 'img' : undefined"
    :aria-label="labelled ? t(meta.labelKey) : undefined"
    :aria-hidden="labelled ? undefined : 'true'"
  >
    <component :is="meta.icon" />
  </span>
</template>
