<script setup lang="ts">
import type { GraphNode, EdgeKind } from "@shared/types";

import { Zap } from "@lucide/vue";
import { computed } from "vue";

import type { ImpactVerb } from "@/lib/meta";

import { SectionCollapsible } from "@/components/common/section-collapsible";
import { EntityChip } from "@/components/entity/entity-chip";
import { useNavigation } from "@/composables/useNavigation";
import { relationSections, nodeFacts } from "@/lib/graph";
import { useGraph } from "@/composables/useGraph";
import { EDGE_META, verbsOf } from "@/lib/meta";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/composables/useT";

/** A flow's writes: into which list, how, with which action — and whether that sets off more. */
const props = defineProps<{
  node: GraphNode;
}>();

const { model } = useGraph();
const navigation = useNavigation();
const t = useT();

/** The impact view asks about one write; a flow that creates and updates opens on the first. */
function verbOf(kinds: readonly EdgeKind[]): ImpactVerb {
  return verbsOf(kinds)[0] ?? "update";
}

const rows = computed(() => {
  const writes = relationSections(model, props.node.id).find(
    (section) => section.group === "writes" && section.direction === "out",
  );
  return (writes?.entries ?? []).map((entry) => ({
    node: entry.node,
    how: entry.kinds.map((kind) => t(EDGE_META[kind].verbKey)).join(" · "),
    actions: [...new Set(entry.actions)],
    triggers: nodeFacts(model, entry.node.id).triggers,
    verb: verbOf(entry.kinds),
  }));
});

const continuing = computed(() => rows.value.filter((row) => row.triggers > 0));
</script>

<template>
  <SectionCollapsible
    v-if="rows.length > 0"
    :title="t('uiSecWritesTo')"
    :count="rows.length"
    :open="true"
  >
    <div class="flex flex-col gap-2.5 text-body-sm">
      <div v-for="row in rows" :key="row.node.id" class="flex flex-col gap-0.75">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-caption text-muted-foreground">{{ row.how }}</span>
          <EntityChip :node="row.node" @click="navigation.select(row.node.id)" />
          <Badge v-if="row.triggers > 0" variant="secondary">
            <Zap aria-hidden="true" />
            {{ t("inspectorTriggersFlows", { count: row.triggers }) }}
          </Badge>
          <Badge v-else variant="secondary">{{ t("uiStartsNothing") }}</Badge>
        </div>
        <span
          v-if="row.actions.length > 0"
          class="font-mono text-caption-sm wrap-anywhere text-muted-foreground"
        >
          {{ row.actions.join(" · ") }}
        </span>
      </div>
      <Button
        v-for="row in continuing"
        :key="row.node.id"
        variant="outline"
        size="compact"
        class="max-w-full self-start"
        @click="navigation.openImpact(row.node.id, row.verb)"
      >
        <Zap aria-hidden="true" />
        <span class="truncate">{{ t("inspectorImpactFrom", { name: row.node.label }) }}</span>
      </Button>
    </div>
  </SectionCollapsible>
</template>
