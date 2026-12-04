<script setup lang="ts">
import type { GraphNode, NodeType } from "@shared/types";
import type { Component } from "vue";

import { ShieldExclamationPoint, LinkBroken, Building, Layers, Table, Zap } from "@lucide/vue";
import { useRoute } from "vue-router";
import { computed } from "vue";

import {
  BreadcrumbSeparator,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  Breadcrumb,
} from "@/components/ui/breadcrumb";
import { useNavigation } from "@/composables/useNavigation";
import { TypeIcon } from "@/components/entity/type-icon";
import { useGraph } from "@/composables/useGraph";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/composables/useT";

interface Crumb {
  key: string;
  label: string;
  icon?: Component;
  /** A node crumb shows its type tile instead of an icon. */
  type?: NodeType;
  /** The view a node is shown in (Impact-Analyse): a chip, not a place. */
  isView?: boolean;
  open?: () => void;
}

const route = useRoute();
const { graph, brand, model } = useGraph();
const navigation = useNavigation();
const t = useT();

const environmentName = graph.environment.name ?? graph.environment.environmentId;
// A brand title already names the organisation in the topbar; the crumb then only needs the
// environment.
const environment = brand.title
  ? environmentName
  : t("shellEnvironment", { tenant: graph.tenant, environment: environmentName });

const node = computed(() => {
  const id = navigation.nodeId.value ?? navigation.selectedId.value;
  return id ? model.nodes.get(id) : undefined;
});

/** The solution a node is shown in when no scope says otherwise; "" is the leftovers group. */
function solutionOf(target: GraphNode | undefined): string | null {
  if (!target) return null;
  return target.solutions?.[0] ?? "";
}

function solutionCrumb(): Crumb {
  const solution = navigation.solution.value ?? solutionOf(node.value);
  if (solution === null) {
    return {
      key: "solution",
      label: t("uiAllSolutions"),
      icon: Layers,
      open: () => navigation.openOverview(),
    };
  }
  return {
    key: "solution",
    label: solution || t("uiNoSolutionGroup"),
    icon: Layers,
    open: () => navigation.openOverview(solution),
  };
}

const crumbs = computed((): Crumb[] => {
  const root: Crumb = {
    key: "environment",
    label: environment,
    icon: Building,
    open: () => navigation.openOverview(),
  };

  switch (route.name) {
    case "findings":
      return [root, { key: "findings", label: t("shellFindings"), icon: ShieldExclamationPoint }];
    case "relations":
      return [root, { key: "relations", label: t("shellRelations"), icon: Table }];
    case "overview":
    case "impact":
    case "dependencies":
      break;
    default:
      return [root];
  }

  const list = [root, solutionCrumb()];
  const current = node.value;
  if (current) {
    list.push({
      key: "node",
      label: current.label,
      type: current.type,
      open: () => navigation.openOverview(navigation.solution.value, current.id),
    });
  }
  if (route.name === "impact") {
    list.push({ key: "view", label: t("shellImpact"), icon: Zap, isView: true });
  }
  if (route.name === "dependencies") {
    list.push({ key: "view", label: t("shellDependencies"), icon: LinkBroken, isView: true });
  }
  return list;
});
</script>

<template>
  <Breadcrumb :aria-label="t('shellBreadcrumb')" class="min-w-0">
    <BreadcrumbList class="flex-nowrap gap-1.5 text-body sm:gap-1.5">
      <template v-for="(crumb, index) in crumbs" :key="crumb.key">
        <BreadcrumbSeparator v-if="index > 0" class="[&>svg]:size-3.25" />
        <BreadcrumbItem class="min-w-0">
          <BreadcrumbPage
            v-if="index === crumbs.length - 1"
            class="flex min-w-0 items-center gap-1.5 font-medium"
          >
            <Badge v-if="crumb.isView" variant="secondary">
              <component :is="crumb.icon" aria-hidden="true" />
              {{ crumb.label }}
            </Badge>
            <template v-else>
              <TypeIcon v-if="crumb.type" :type="crumb.type" labelled />
              <component
                :is="crumb.icon"
                v-else
                class="size-3.5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <span class="truncate">{{ crumb.label }}</span>
            </template>
          </BreadcrumbPage>
          <BreadcrumbLink
            v-else-if="crumb.open"
            as="button"
            type="button"
            class="flex min-w-0 items-center gap-1.5 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            @click="crumb.open"
          >
            <TypeIcon v-if="crumb.type" :type="crumb.type" labelled />
            <component :is="crumb.icon" v-else class="size-3.5 shrink-0" aria-hidden="true" />
            <span class="truncate">{{ crumb.label }}</span>
          </BreadcrumbLink>
          <span v-else class="flex min-w-0 items-center gap-1.5">
            <TypeIcon v-if="crumb.type" :type="crumb.type" labelled />
            <span class="truncate">{{ crumb.label }}</span>
          </span>
        </BreadcrumbItem>
      </template>
    </BreadcrumbList>
  </Breadcrumb>
</template>
