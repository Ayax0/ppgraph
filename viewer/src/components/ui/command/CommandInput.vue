<script setup lang="ts">
import type { ListboxFilterEmits, ListboxFilterProps } from "reka-ui";
import type { HTMLAttributes } from "vue";

import { useForwardProps, ListboxFilter } from "reka-ui";
import { reactiveOmit } from "@vueuse/core";
import { SearchIcon } from "@lucide/vue";
import { computed } from "vue";

import { InputGroupAddon, InputGroup } from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

import type { CommandInputVariants } from ".";

import { commandInputVariants, useCommand } from ".";

defineOptions({
  inheritAttrs: false,
});

const props = defineProps<
  {
    class?: HTMLAttributes["class"];
    variant?: CommandInputVariants["variant"];
  } & ListboxFilterProps
>();

const emits = defineEmits<ListboxFilterEmits>();

const delegatedProps = reactiveOmit(props, "class", "variant", "modelValue");

const forwardedProps = useForwardProps(delegatedProps);

const { filterState } = useCommand();

// Bound with v-model, the caller searches and lists only what it found; unbound, the command
// filters its own items by their text. `variant="bare"` renders the input alone (the root, so a
// template ref reaches it), for a search bar the caller lays out itself.
const search = computed({
  get: () => props.modelValue ?? filterState.search,
  set: (value: string) => {
    if (props.modelValue === undefined) filterState.search = value;
    else emits("update:modelValue", value);
  },
});
</script>

<template>
  <ListboxFilter
    v-if="variant === 'bare'"
    v-bind="{ ...forwardedProps, ...$attrs }"
    v-model="search"
    data-slot="command-input"
    :class="cn(commandInputVariants({ variant }), props.class)"
  />
  <div v-else data-slot="command-input-wrapper" class="p-1 pb-0">
    <InputGroup
      class="bg-input/30 border-input/30 h-8! rounded-lg! shadow-none! *:data-[slot=input-group-addon]:pl-2!"
    >
      <ListboxFilter
        v-bind="{ ...forwardedProps, ...$attrs }"
        v-model="search"
        data-slot="command-input"
        auto-focus
        :class="cn(commandInputVariants({ variant }), props.class)"
      />
      <InputGroupAddon>
        <SearchIcon class="size-4 shrink-0 opacity-50" />
      </InputGroupAddon>
    </InputGroup>
  </div>
</template>
