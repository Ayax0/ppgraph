<script setup lang="ts">
import type { GraphNode } from "@shared/types";

import { Layers } from "@lucide/vue";
import { computed } from "vue";

import { SectionCollapsible } from "@/components/common/section-collapsible";
import { useNavigation } from "@/composables/useNavigation";
import { IconTile } from "@/components/common/icon-tile";
import { CountRow } from "@/components/common/count-row";
import { useT } from "@/composables/useT";

/** The solutions that draw the same object, each with how often it is linked there. */
const props = defineProps<{
  node: GraphNode;
}>();

const navigation = useNavigation();
const t = useT();

const solutions = computed(() =>
  (props.node.solutions ?? []).map((solution) => ({
    solution,
    links: props.node.usedBy?.find((entry) => entry.solution === solution)?.links,
  })),
);
</script>

<template>
  <!-- Only for an object in several solutions; a single one is already in the header. -->
  <SectionCollapsible
    v-if="solutions.length > 1"
    :title="t('uiSecAlsoIn')"
    :count="solutions.length"
  >
    <div class="-mx-1.5 flex flex-col">
      <CountRow
        v-for="{ solution, links } in solutions"
        :key="solution"
        :label="solution"
        :count="links"
        emphasis="muted"
        class="h-6.5 text-body-sm"
        @click="navigation.openOverview(solution, node.id)"
      >
        <template #icon>
          <IconTile><Layers /></IconTile>
        </template>
      </CountRow>
    </div>
  </SectionCollapsible>
</template>
