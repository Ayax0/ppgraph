<script setup lang="ts">
import type { TabsListProps } from "reka-ui";
import type { HTMLAttributes } from "vue";

import { reactiveOmit } from "@vueuse/core";
import { TabsList } from "reka-ui";

import { cn } from "@/lib/utils";

import type { TabsListVariants } from ".";

import { tabsListVariants } from ".";

const props = withDefaults(
  defineProps<
    {
      class?: HTMLAttributes["class"];
      variant?: TabsListVariants["variant"];
    } & TabsListProps
  >(),
  {
    variant: "default",
  },
);

const delegatedProps = reactiveOmit(props, "class", "variant");
</script>

<template>
  <TabsList
    data-slot="tabs-list"
    :data-variant="variant"
    v-bind="delegatedProps"
    :class="cn(tabsListVariants({ variant }), props.class)"
  >
    <slot />
  </TabsList>
</template>
