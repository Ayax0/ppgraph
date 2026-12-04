<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import type { Severity } from "@/lib/meta";

import { SEVERITY_META } from "@/lib/meta";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

import type { SeverityDotVariants } from ".";

import { severityDotVariants } from ".";

const props = defineProps<{
  severity: Severity;
  size?: SeverityDotVariants["size"];
  /** Announce the severity; off when text next to the dot already says it. */
  labelled?: boolean;
  class?: HTMLAttributes["class"];
}>();

const t = useT();
</script>

<template>
  <span
    :class="cn(severityDotVariants({ severity, size }), props.class)"
    :role="labelled ? 'img' : undefined"
    :aria-label="labelled ? t(SEVERITY_META[severity].labelKey) : undefined"
    :aria-hidden="labelled ? undefined : 'true'"
  />
</template>
