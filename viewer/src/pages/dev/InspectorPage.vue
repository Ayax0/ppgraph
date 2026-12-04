<script setup lang="ts">
// Dev-only work bench (route /dev/inspector); never part of a production build. The inspector for
// a node of each type in each view, and the environment card, on the sample report. Query:
// `view` (overview | impact | dependencies | sections) narrows the bench, `dark` switches the
// theme. Bench captions are node roles, not wording, so they are not in a catalogue.
import type { GraphNode } from "@shared/types";

import { useRoute } from "vue-router";
import { computed } from "vue";

import type { InspectorContext } from "@/components/inspector/inspector-panel";
import type { ImpactVerb } from "@/lib/meta";

import {
  FlowWritesSection,
  PropertiesSection,
  SolutionsSection,
  RelationsSection,
  CascadeSection,
} from "@/components/inspector/inspector-sections";
import { EnvironmentCard } from "@/components/overview/environment-card";
import { InspectorPanel } from "@/components/inspector/inspector-panel";
import { useGraph } from "@/composables/useGraph";
import { cascade } from "@/lib/graph";

const { graph, model } = useGraph();
const route = useRoute();

function sample(predicate: (node: GraphNode) => boolean): GraphNode {
  const node = graph.nodes.find(predicate);
  if (!node) throw new Error("The sample report lacks a node this bench shows.");
  return node;
}

function most(type: GraphNode["type"], score: (node: GraphNode) => number): GraphNode {
  const [best] = graph.nodes
    .filter((node) => node.type === type)
    .sort((a, b) => score(b) - score(a));
  if (!best) throw new Error(`The sample report has no ${type}.`);
  return best;
}

const flowsSetOff = (node: GraphNode): number => cascade(model, node.id, "update").summary.flows;

const cascading = most("list", flowsSetOff);
const shared = most("list", (node) => node.solutions?.length ?? 0);
const flow = sample((node) => node.label.endsWith("Process task outcome"));
const app = most("app", (node) => model.outgoing.get(node.id)?.length ?? 0);
const site = sample((node) => node.id === cascading.siteId);
const unresolved = sample((node) => node.type === "list" && node.resolved === false);
const disabled = sample((node) => node.state === "disabled");
const table = most("table", (node) => node.solutions?.length ?? 0);
const dead = sample((node) => model.findingsByNode.get(node.id)?.[0]?.kind === "deadTrigger");

const updateCascade = cascade(model, cascading.id, "update");
// The end of the chain that writes back into the changed list: the mockup's selected path.
const cycleItem = updateCascade.nodes.find(
  (item) => item.role === "target" && item.end === "cycle",
)?.id;

interface Bench {
  caption: string;
  node: GraphNode;
  context: InspectorContext;
}

const overview: InspectorContext = { view: "overview" };
const dependencies: InspectorContext = { view: "dependencies" };

function impact(node: GraphNode, verb: ImpactVerb): InspectorContext {
  return { view: "impact", cascade: cascade(model, node.id, verb) };
}

const BENCHES: Record<"dependencies" | "overview" | "impact", Bench[]> = {
  overview: [
    { caption: "list with cascade", node: cascading, context: overview },
    { caption: "flow", node: flow, context: overview },
    { caption: "app", node: app, context: overview },
    { caption: "site", node: site, context: overview },
    { caption: "unresolved list", node: unresolved, context: overview },
    { caption: "disabled flow", node: disabled, context: overview },
    { caption: "dead trigger", node: dead, context: overview },
    { caption: "table", node: table, context: overview },
  ],
  impact: [
    {
      caption: "update · path to the cycle",
      node: cascading,
      context: { view: "impact", cascade: updateCascade, item: cycleItem },
    },
    { caption: "create · no item", node: cascading, context: impact(cascading, "create") },
    { caption: "delete", node: cascading, context: impact(cascading, "delete") },
    { caption: "shared list", node: shared, context: impact(shared, "update") },
    { caption: "unresolved list", node: unresolved, context: impact(unresolved, "update") },
    { caption: "table", node: table, context: impact(table, "update") },
  ],
  dependencies: [
    { caption: "shared list", node: shared, context: dependencies },
    { caption: "list with cascade", node: cascading, context: dependencies },
    { caption: "flow", node: flow, context: dependencies },
    { caption: "dead trigger", node: dead, context: dependencies },
    { caption: "app", node: app, context: dependencies },
    { caption: "site", node: site, context: dependencies },
  ],
};

const view = computed(() => (typeof route.query.view === "string" ? route.query.view : null));
const isDark = computed(() => route.query.dark !== undefined);
const benches = computed(() =>
  Object.entries(BENCHES).filter(([name]) => view.value === null || view.value === name),
);
</script>

<template>
  <div :class="{ dark: isDark }" class="h-svh overflow-y-auto">
    <div class="flex min-h-full flex-col gap-8 bg-canvas p-6 text-foreground">
      <section v-if="view === null || view === 'overview'" class="flex flex-col gap-3">
        <h2 class="font-mono text-xs text-muted-foreground">EnvironmentCard</h2>
        <EnvironmentCard />
      </section>

      <section v-for="[name, list] in benches" :key="name" class="flex flex-col gap-3">
        <h2 class="font-mono text-xs text-muted-foreground">InspectorPanel · {{ name }}</h2>
        <div class="flex flex-wrap items-start gap-4">
          <div
            v-for="bench in list"
            :key="bench.caption"
            class="w-90 shrink-0 overflow-hidden rounded-lg border bg-background"
          >
            <p class="border-b px-4 py-1 font-mono text-caption-sm text-muted-foreground">
              {{ bench.caption }}
            </p>
            <InspectorPanel :node-id="bench.node.id" :context="bench.context" />
          </div>
        </div>
      </section>

      <!-- The sections opened, which the panels above keep closed. -->
      <section v-if="view === 'sections'" class="flex flex-wrap items-start gap-4">
        <div class="w-90 shrink-0 rounded-lg border bg-background px-4">
          <CascadeSection :cascade="updateCascade" open />
          <SolutionsSection :node="cascading" open />
          <PropertiesSection :node="cascading" open />
        </div>
        <div class="w-90 shrink-0 rounded-lg border bg-background px-4">
          <RelationsSection :node="cascading" open />
        </div>
        <div class="w-90 shrink-0 rounded-lg border bg-background px-4">
          <FlowWritesSection :node="flow" />
          <RelationsSection :node="flow" open />
          <PropertiesSection :node="flow" open />
        </div>
        <div class="w-90 shrink-0 rounded-lg border bg-background px-4">
          <RelationsSection :node="app" open />
          <PropertiesSection :node="unresolved" open />
          <RelationsSection :node="table" open />
        </div>
      </section>
    </div>
  </div>
</template>
