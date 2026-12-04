<script setup lang="ts">
import type { PrimitiveProps } from "reka-ui";
import type { HTMLAttributes } from "vue";

import { reactiveOmit } from "@vueuse/core";
import { Primitive } from "reka-ui";

import { cn } from "@/lib/utils";

import type { BadgeVariants } from ".";

import { badgeVariants } from ".";

const props = defineProps<
  {
    variant?: BadgeVariants["variant"];
    size?: BadgeVariants["size"];
    class?: HTMLAttributes["class"];
  } & PrimitiveProps
>();

const delegatedProps = reactiveOmit(props, "class");
</script>

<template>
  <Primitive
    data-slot="badge"
    :data-variant="variant"
    :class="cn(badgeVariants({ variant, size }), props.class)"
    v-bind="delegatedProps"
  >
    <slot />
  </Primitive>
</template>
