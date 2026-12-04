<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";
import type { GraphNode } from "@shared/types";
import type { HTMLAttributes } from "vue";

import { LinkBroken } from "@lucide/vue";
import { RouterLink } from "vue-router";
import { computed } from "vue";

import { TypeIcon } from "@/components/entity/type-icon";
import { isUnresolved } from "@/lib/graph";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

import type { EntityChipVariants } from ".";

import { entityChipVariants } from ".";

const props = defineProps<{
  node: GraphNode;
  /** Quiet number after the name (items, solutions, links). */
  count?: number;
  selected?: boolean;
  /** Overrides what the node says about itself (unresolved → ghost, disabled → dormant). */
  variant?: EntityChipVariants["variant"];
  appearance?: EntityChipVariants["appearance"];
  /**
   * An unresolved node keeps its name (the GUID it is referenced by) and gets a broken link beside
   * it, instead of only saying "nicht aufgelöst": where nodes are read for their names, a table.
   */
  showName?: boolean;
  /** A link; otherwise a click listener makes the chip a button, and without either it is text. */
  to?: RouteLocationRaw;
  onClick?: (event: MouseEvent) => void;
  class?: HTMLAttributes["class"];
}>();

const t = useT();

const variant = computed((): EntityChipVariants["variant"] => {
  if (props.variant) return props.variant;
  if (isUnresolved(props.node)) return "ghost";
  return props.node.state === "disabled" ? "dormant" : "default";
});

const isGhost = computed(() => variant.value === "ghost");

const tag = computed(() => {
  if (props.to) return RouterLink;
  return props.onClick ? "button" : "span";
});
</script>

<template>
  <component
    :is="tag"
    :to="to"
    :type="tag === 'button' ? 'button' : undefined"
    :title="node.label"
    :class="
      cn(
        entityChipVariants({ variant, appearance, selected, interactive: tag !== 'span' }),
        props.class,
      )
    "
    @click="onClick"
  >
    <TypeIcon :type="node.type" labelled />
    <span class="truncate">{{ isGhost && !showName ? t("commonUnresolved") : node.label }}</span>
    <LinkBroken
      v-if="isGhost && showName"
      class="size-3.5 shrink-0 text-severity-warning-foreground"
      role="img"
      :aria-label="t('commonUnresolved')"
    />
    <span v-if="count !== undefined" class="font-normal text-muted-foreground tabular-nums">
      {{ count }}
    </span>
  </component>
</template>
