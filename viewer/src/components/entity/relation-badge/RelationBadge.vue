<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { computed } from "vue";

import type { ViewEdgeKind } from "@/lib/meta";

import { EDGE_META, STROKE } from "@/lib/meta";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

import type { RelationBadgeVariants } from ".";

import { relationBadgeVariants } from ".";

const props = defineProps<{
  kind: ViewEdgeKind;
  appearance?: RelationBadgeVariants["appearance"];
  class?: HTMLAttributes["class"];
}>();

const t = useT();
const meta = computed(() => EDGE_META[props.kind]);
const tone = computed(() => STROKE[meta.value.style].tone);
</script>

<template>
  <span :class="cn(relationBadgeVariants({ appearance, tone }), props.class)">
    <component :is="meta.icon" v-if="appearance !== 'plain'" aria-hidden="true" />
    {{ t(meta.verbKey) }}
  </span>
</template>
