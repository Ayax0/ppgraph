<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { cn } from "@/lib/utils";

import type { KeyValueListVariants } from ".";

import { keyValueListVariants } from ".";

const props = defineProps<{
  labelWidth?: KeyValueListVariants["labelWidth"];
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <dl :class="cn(keyValueListVariants({ labelWidth }), props.class)">
    <slot />
  </dl>
</template>
