<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { TriangleExclamationPoint, CircleCheck } from "@lucide/vue";

import { useGraph } from "@/composables/useGraph";
import { formatDateTime } from "@/lib/format";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

import type { SourcesStatusVariants } from ".";

import { sourcesStatusLabelVariants, sourcesStatusVariants } from ".";

const props = withDefaults(
  defineProps<{
    size?: SourcesStatusVariants["size"];
    class?: HTMLAttributes["class"];
  }>(),
  { size: "default" },
);

const { graph, locale, model } = useGraph();
const t = useT();

const total = graph.sources.length;
const isComplete = model.sourcesRead === total;
const date = formatDateTime(graph.generatedAt, locale);
</script>

<template>
  <div :class="cn(sourcesStatusVariants({ size }), props.class)">
    <CircleCheck v-if="isComplete" class="text-success" aria-hidden="true" />
    <TriangleExclamationPoint v-else class="text-severity-warning" aria-hidden="true" />
    <div class="flex min-w-0 flex-col">
      <span :class="sourcesStatusLabelVariants({ size })">
        {{
          isComplete
            ? t("shellSourcesAllRead", { count: total })
            : t("shellSourcesSomeRead", { ok: model.sourcesRead, count: total })
        }}
      </span>
      <span v-if="size === 'default'" class="text-caption text-muted-foreground">
        {{ t("shellGeneratedAt", { date }) }}
      </span>
    </div>
  </div>
</template>
