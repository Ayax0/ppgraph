<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import type { Severity } from "@/lib/meta";

import { Badge } from "@/components/ui/badge";
import { SEVERITY_META } from "@/lib/meta";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

import type { SeverityBadgeVariants } from ".";

import { severityBadgeVariants } from ".";

const props = defineProps<{
  severity: Severity;
  /** With a count: "2 Warnungen". Without: the severity's icon and name ("Kritisch"). */
  count?: number;
  size?: SeverityBadgeVariants["size"];
  class?: HTMLAttributes["class"];
}>();

const t = useT();
</script>

<template>
  <Badge variant="outline" :class="cn(severityBadgeVariants({ severity, size }), props.class)">
    <template v-if="count === undefined">
      <component :is="SEVERITY_META[severity].icon" aria-hidden="true" />
      {{ t(SEVERITY_META[severity].labelKey) }}
    </template>
    <template v-else>{{ t(SEVERITY_META[severity].countKey, { count }) }}</template>
  </Badge>
</template>
