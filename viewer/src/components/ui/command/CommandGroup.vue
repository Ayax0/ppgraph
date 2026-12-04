<script setup lang="ts">
import type { ListboxGroupProps } from "reka-ui";
import type { HTMLAttributes } from "vue";

import { ListboxGroupLabel, ListboxGroup, useId } from "reka-ui";
import { onUnmounted, onMounted, computed } from "vue";
import { reactiveOmit } from "@vueuse/core";

import { cn } from "@/lib/utils";

import { provideCommandGroupContext, useCommand } from ".";

const props = defineProps<
  {
    class?: HTMLAttributes["class"];
    heading?: string;
  } & ListboxGroupProps
>();

const delegatedProps = reactiveOmit(props, "class");

const { allGroups, filterState } = useCommand();
const id = useId();

const isRender = computed(() => (!filterState.search ? true : filterState.filtered.groups.has(id)));

provideCommandGroupContext({ id });
onMounted(() => {
  if (!allGroups.value.has(id)) allGroups.value.set(id, new Set());
});
onUnmounted(() => {
  allGroups.value.delete(id);
});
</script>

<template>
  <ListboxGroup
    v-bind="delegatedProps"
    :id="id"
    data-slot="command-group"
    :class="
      cn(
        'text-foreground **:[[cmdk-group-heading]]:text-muted-foreground overflow-hidden p-1 **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium',
        props.class,
      )
    "
    :hidden="isRender ? undefined : true"
  >
    <!-- The `heading` slot replaces the plain heading text: a count beside it, own spacing. -->
    <ListboxGroupLabel v-if="heading || $slots.heading" data-slot="command-group-heading" class="">
      <slot name="heading">{{ heading }}</slot>
    </ListboxGroupLabel>
    <slot />
  </ListboxGroup>
</template>
