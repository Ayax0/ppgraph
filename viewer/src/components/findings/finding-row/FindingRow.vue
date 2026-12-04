<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";
import type { HTMLAttributes } from "vue";

import { RouterLink } from "vue-router";
import { computed } from "vue";

import type { FindingKind } from "@/lib/graph";

import { IconTile } from "@/components/common/icon-tile";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/composables/useT";
import { FINDING_META } from "@/lib/meta";
import { cn } from "@/lib/utils";

import { findingRowVariants } from ".";

/**
 * One line of the findings list: the kind's icon in its severity, its title as the link to the
 * finding, where it is filed, and what it involves below (default slot). The title's link
 * covers the whole row; links in the slot need `relative z-1` to stay clickable on their own.
 */
const props = defineProps<{
  kind: FindingKind;
  to: RouteLocationRaw;
  /** Members of a folded row ("Selbst-Trigger mit Bedingung 12"). */
  count?: number;
  /** Quiet, on the right: the solution the finding is filed under. */
  aside?: string;
  selected?: boolean;
  class?: HTMLAttributes["class"];
}>();

const t = useT();
const meta = computed(() => FINDING_META[props.kind]);
</script>

<template>
  <li :class="cn(findingRowVariants({ selected }), props.class)">
    <IconTile :tone="meta.severity" size="lg">
      <component :is="meta.icon" />
    </IconTile>
    <div class="flex min-w-0 flex-1 flex-col gap-1.5">
      <div class="flex min-h-5 items-center gap-2">
        <RouterLink
          :to="to"
          class="text-body-lg leading-5 font-semibold outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
        >
          {{ t(meta.titleKey) }}
        </RouterLink>
        <Badge v-if="count !== undefined" variant="secondary" size="sm" class="tabular-nums">
          {{ count }}
        </Badge>
        <span v-if="aside" class="ml-auto shrink-0 truncate text-xs text-muted-foreground">
          {{ aside }}
        </span>
      </div>
      <div v-if="$slots.default" class="flex flex-wrap items-center gap-1.5 text-body-sm">
        <slot />
      </div>
    </div>
  </li>
</template>
