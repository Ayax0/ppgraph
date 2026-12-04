<script setup lang="ts">
import type { DialogTitleProps } from "reka-ui";
import type { HTMLAttributes } from "vue";

import { useForwardProps, DialogTitle } from "reka-ui";
import { reactiveOmit } from "@vueuse/core";

import { cn } from "@/lib/utils";

const props = defineProps<{ class?: HTMLAttributes["class"] } & DialogTitleProps>();

const delegatedProps = reactiveOmit(props, "class");

const forwardedProps = useForwardProps(delegatedProps);
</script>

<template>
  <DialogTitle
    data-slot="dialog-title"
    v-bind="forwardedProps"
    :class="cn('leading-none font-medium cn-font-heading', props.class)"
  >
    <slot />
  </DialogTitle>
</template>
