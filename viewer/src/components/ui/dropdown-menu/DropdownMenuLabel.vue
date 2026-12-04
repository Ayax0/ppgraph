<script setup lang="ts">
import type { DropdownMenuLabelProps } from "reka-ui";
import type { HTMLAttributes } from "vue";

import { DropdownMenuLabel, useForwardProps } from "reka-ui";
import { reactiveOmit } from "@vueuse/core";

import { cn } from "@/lib/utils";

const props = defineProps<
  { class?: HTMLAttributes["class"]; inset?: boolean } & DropdownMenuLabelProps
>();

const delegatedProps = reactiveOmit(props, "class", "inset");
const forwardedProps = useForwardProps(delegatedProps);
</script>

<template>
  <DropdownMenuLabel
    data-slot="dropdown-menu-label"
    :data-inset="inset ? '' : undefined"
    v-bind="forwardedProps"
    :class="
      cn('text-muted-foreground px-2 py-1.5 text-xs font-medium data-inset:pl-8', props.class)
    "
  >
    <slot />
  </DropdownMenuLabel>
</template>
