<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import type { Severity } from "@/lib/meta";

import { SEVERITY_META } from "@/lib/meta";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

import type { SeverityMarkerVariants } from ".";

import { severityMarkerVariants } from ".";

const props = defineProps<{
  severity: Severity;
  variant?: SeverityMarkerVariants["variant"];
  class?: HTMLAttributes["class"];
}>();

const t = useT();
</script>

<template>
  <span
    role="img"
    :aria-label="t(SEVERITY_META[severity].labelKey)"
    :class="cn(severityMarkerVariants({ severity, variant }), props.class)"
  >
    <component :is="SEVERITY_META[severity].icon" v-if="variant !== 'dot'" aria-hidden="true" />
  </span>
</template>
