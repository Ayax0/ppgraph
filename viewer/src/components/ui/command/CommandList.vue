<script setup lang="ts">
import type { ListboxContentProps } from "reka-ui";
import type { HTMLAttributes } from "vue";

import { useForwardProps, ListboxContent } from "reka-ui";
import { reactiveOmit } from "@vueuse/core";

import { cn } from "@/lib/utils";

const props = defineProps<{ class?: HTMLAttributes["class"] } & ListboxContentProps>();

const delegatedProps = reactiveOmit(props, "class");

const forwarded = useForwardProps(delegatedProps);
</script>

<template>
  <ListboxContent
    data-slot="command-list"
    v-bind="forwarded"
    :class="
      cn(
        'no-scrollbar max-h-72 scroll-py-1 outline-none overflow-x-hidden overflow-y-auto',
        props.class,
      )
    "
  >
    <div role="presentation">
      <slot />
    </div>
  </ListboxContent>
</template>
