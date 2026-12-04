<script setup lang="ts">
import type { NodeProps } from "@xyflow/vue";

import { computed } from "vue";

import { severityBadgeVariants } from "@/components/common/severity";
import { OVERVIEW } from "@/lib/layout/overview";
import { Badge } from "@/components/ui/badge";
import { SEVERITY_META } from "@/lib/meta";
import { useT } from "@/composables/useT";
import { cn } from "@/lib/utils";

import type { SolutionCardCanvasNode } from ".";

import { useScreenSized } from "../node-parts";
import { solutionCardVariants } from ".";

const props = defineProps<NodeProps<SolutionCardCanvasNode>>();

/** The header sits in the card's padding as the layout measured it. */
const padding = {
  paddingInline: `${OVERVIEW.card.paddingX}px`,
  paddingTop: `${OVERVIEW.card.paddingTop}px`,
};

const t = useT();
const screenSized = useScreenSized();

const meta = computed(() => {
  const { objectCount: count, sharedCount: shared } = props.data;
  return shared ? t("graphObjectsShared", { count, shared }) : t("graphObjects", { count });
});
</script>

<template>
  <div :class="solutionCardVariants({ selected: data.selected, dimmed: data.dimmed })">
    <div :style="padding">
      <div class="flex origin-top-left flex-col" :style="screenSized">
        <div class="flex min-w-0 items-center gap-1.5">
          <button
            type="button"
            :title="data.title"
            class="truncate rounded-sm text-left text-body leading-4 font-semibold outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {{ data.title }}
          </button>
          <Badge
            v-if="data.severity && data.findingCount"
            variant="outline"
            :class="
              cn(
                'ml-auto tabular-nums',
                severityBadgeVariants({ severity: data.severity, size: 'sm' }),
              )
            "
          >
            <component
              :is="SEVERITY_META[data.severity].icon"
              role="img"
              :aria-label="t(SEVERITY_META[data.severity].labelKey)"
            />
            {{ data.findingCount }}
          </Badge>
        </div>
        <p class="truncate text-caption leading-[14px] text-muted-foreground">{{ meta }}</p>
      </div>
    </div>
  </div>
</template>
