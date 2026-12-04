<script setup lang="ts">
import { ShieldExclamationPoint, PanelLeft, Network, Layers, Table } from "@lucide/vue";
import { useRoute } from "vue-router";
import { computed } from "vue";

import {
  SidebarGroupLabel,
  SidebarMenuButton,
  SidebarMenuBadge,
  SidebarSeparator,
  SidebarMenuItem,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarGroup,
  SidebarMenu,
  useSidebar,
  Sidebar,
} from "@/components/ui/sidebar";
import { SeverityBadge, SeverityDot } from "@/components/common/severity";
import { SourcesStatus } from "@/components/shell/sources-status";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { useNavigation } from "@/composables/useNavigation";
import { BrandMark } from "@/components/shell/brand-mark";
import { IconTile } from "@/components/common/icon-tile";
import { useGraph } from "@/composables/useGraph";
import { Button } from "@/components/ui/button";
import { useT } from "@/composables/useT";
import { attentionOf } from "@/lib/meta";

const { model } = useGraph();
const navigation = useNavigation();
const route = useRoute();
const t = useT();
const { toggleSidebar, state } = useSidebar();

const isCollapsed = computed(() => state.value === "collapsed");
// The canvas views of the graph; the diagram entry stays active while one is open.
const isDiagram = computed(
  () => route.name === "overview" || route.name === "impact" || route.name === "dependencies",
);

const criticalCount = model.findingCounts.critical;

// Only what needs attention gets a dot; notes alone do not.
const solutions = model.solutions.map((solution) => ({
  ...solution,
  attention: attentionOf(solution.findings),
}));

function isScope(solution: string | null): boolean {
  return route.name === "overview" && navigation.solution.value === solution;
}
</script>

<template>
  <Sidebar collapsible="icon">
    <SidebarHeader class="pt-3">
      <BrandMark class="px-1 group-data-[collapsible=icon]:px-0" />
    </SidebarHeader>

    <SidebarContent>
      <nav :aria-label="t('shellNavigation')" class="flex flex-col">
        <SidebarGroup>
          <SidebarGroupLabel>{{ t("shellGroupView") }}</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                :is-active="isDiagram"
                :tooltip="t('uiDiagram')"
                @click="navigation.openOverview(navigation.solution.value)"
              >
                <Network />
                <span>{{ t("uiDiagram") }}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                :is-active="route.name === 'findings'"
                :tooltip="t('shellFindings')"
                class="relative"
                @click="navigation.openFindings()"
              >
                <ShieldExclamationPoint />
                <!-- In the rail the count is gone; a dot still says something is critical. -->
                <SeverityDot
                  v-if="criticalCount && isCollapsed"
                  severity="critical"
                  size="md"
                  labelled
                  class="absolute top-1 right-1 ring-2 ring-sidebar"
                />
                <span>{{ t("shellFindings") }}</span>
              </SidebarMenuButton>
              <SidebarMenuBadge class="gap-1.5 font-normal text-muted-foreground">
                <SeverityBadge
                  v-if="criticalCount"
                  severity="critical"
                  :count="criticalCount"
                  size="sm"
                />
                {{ model.findings.length }}
              </SidebarMenuBadge>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                :is-active="route.name === 'relations'"
                :tooltip="t('shellRelations')"
                @click="navigation.openRelations()"
              >
                <Table />
                <span>{{ t("shellRelations") }}</span>
              </SidebarMenuButton>
              <SidebarMenuBadge class="font-normal text-muted-foreground">
                {{ model.relationCount }}
              </SidebarMenuBadge>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <!-- The group labels are gone in the rail; a line keeps the two groups apart. -->
        <SidebarSeparator class="hidden group-data-[collapsible=icon]:block" />

        <SidebarGroup>
          <SidebarGroupLabel>{{ t("shellGroupSolutions") }}</SidebarGroupLabel>
          <SidebarMenu class="gap-px">
            <SidebarMenuItem>
              <!-- In the rail the diagram entry already marks the page; one active icon is enough. -->
              <SidebarMenuButton
                :is-active="isScope(null) && !isCollapsed"
                :tooltip="t('uiAllSolutions')"
                @click="navigation.openOverview()"
              >
                <Layers />
                <span>{{ t("uiAllSolutions") }}</span>
              </SidebarMenuButton>
              <SidebarMenuBadge class="font-normal text-muted-foreground">
                {{ solutions.length }}
              </SidebarMenuBadge>
            </SidebarMenuItem>
            <!-- The rail keeps "all solutions" only; one marker per solution would be noise. -->
            <template v-if="!isCollapsed">
              <SidebarMenuItem v-for="solution in solutions" :key="solution.id">
                <SidebarMenuButton
                  :is-active="isScope(solution.id)"
                  @click="navigation.openOverview(solution.id)"
                >
                  <IconTile size="xs">{{ solution.abbreviation }}</IconTile>
                  <span>{{ solution.name || t("uiNoSolutionGroup") }}</span>
                </SidebarMenuButton>
                <SidebarMenuBadge class="gap-1.5 font-normal text-muted-foreground">
                  <SeverityDot v-if="solution.attention" :severity="solution.attention" labelled />
                  {{ solution.nodeCount }}
                </SidebarMenuBadge>
              </SidebarMenuItem>
            </template>
          </SidebarMenu>
        </SidebarGroup>
      </nav>
    </SidebarContent>

    <SidebarFooter
      class="border-t group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:border-t-0"
    >
      <SourcesStatus v-if="!isCollapsed" class="px-2 py-1" />
      <div class="flex items-center justify-between gap-1 group-data-[collapsible=icon]:flex-col">
        <ThemeToggle :compact="isCollapsed" />
        <Button
          variant="ghost"
          size="icon-sm"
          :aria-label="isCollapsed ? t('shellSidebarExpand') : t('shellSidebarCollapse')"
          :title="isCollapsed ? t('shellSidebarExpand') : t('shellSidebarCollapse')"
          @click="toggleSidebar"
        >
          <PanelLeft />
        </Button>
      </div>
    </SidebarFooter>
  </Sidebar>
</template>
