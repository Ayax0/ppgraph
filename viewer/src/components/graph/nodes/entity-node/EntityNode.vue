<script setup lang="ts">
import type { NodeProps } from "@xyflow/vue";

import { computed } from "vue";

import { useSemanticZoom } from "@/composables/useSemanticZoom";
import { TypeIcon } from "@/components/entity/type-icon";
import { useT } from "@/composables/useT";
import { NODE_META } from "@/lib/meta";
import { cn } from "@/lib/utils";

import type { EntityCanvasNode } from ".";

import { toneFillVariants, SeverityMarker, barVariants, barShape } from "../node-parts";
import { entityLabelVariants, entityBoxVariants, entitySubVariants } from ".";

const props = defineProps<NodeProps<EntityCanvasNode>>();

const t = useT();
const level = useSemanticZoom();

const tone = computed(() => NODE_META[props.data.type].tone);
// Flows are pills: an action, not a store.
const boxShape = computed(() => (props.data.type === "flow" ? "pill" : "box"));
const isDormant = computed(() => props.data.state === "dormant");
// Below the detail level a hinted node keeps only its outline.
const isHollow = computed(() => isDormant.value || props.data.state === "ghost");

const secondLine = computed(() => {
  if (props.data.returns) return { text: t("uiBackInChain"), mono: false };
  if (props.data.condition) return { text: props.data.condition, mono: true };
  if (props.data.sublabel) return { text: props.data.sublabel, mono: false };
  return null;
});
</script>

<template>
  <button
    v-if="level === 'detail'"
    type="button"
    :title="data.label"
    :class="
      cn(
        entityBoxVariants({
          shape: boxShape,
          state: data.state,
          shared: data.shared,
          selected: data.selected,
          dimmed: data.dimmed,
        }),
      )
    "
  >
    <TypeIcon :type="data.type" size="md" />
    <span class="flex min-w-0 flex-1 flex-col">
      <span :class="entityLabelVariants({ muted: isDormant })">
        {{ data.label }}
      </span>
      <span v-if="secondLine" :class="entitySubVariants({ mono: secondLine.mono })">
        {{ secondLine.text }}
      </span>
    </span>
    <SeverityMarker
      v-if="data.severity"
      :severity="data.severity"
      class="absolute -top-[7px] -right-[7px]"
    />
  </button>
  <button
    v-else
    type="button"
    :title="data.label"
    :aria-label="data.label"
    class="relative flex size-full items-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
  >
    <span
      :class="
        cn(
          toneFillVariants({ tone }),
          barVariants({
            shape: barShape(data.type),
            hollow: isHollow,
            selected: data.selected || data.related,
            dimmed: data.dimmed,
          }),
        )
      "
    />
    <SeverityMarker
      v-if="data.severity"
      :severity="data.severity"
      variant="dot"
      class="absolute top-[30%] -right-1 -translate-y-1/2"
    />
  </button>
</template>
