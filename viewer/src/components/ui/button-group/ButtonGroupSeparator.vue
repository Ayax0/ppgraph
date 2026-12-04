<script setup lang="ts">
import type { SeparatorProps } from "reka-ui";
import type { HTMLAttributes } from "vue";

import { reactiveOmit } from "@vueuse/core";

import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const props = withDefaults(defineProps<{ class?: HTMLAttributes["class"] } & SeparatorProps>(), {
  orientation: "vertical",
});
const delegatedProps = reactiveOmit(props, "class");
</script>

<template>
  <Separator
    data-slot="button-group-separator"
    v-bind="delegatedProps"
    :orientation="props.orientation"
    :class="
      cn(
        'bg-input relative self-stretch data-horizontal:mx-px data-horizontal:w-auto data-vertical:my-px data-vertical:h-auto',
        props.class,
      )
    "
  />
</template>
