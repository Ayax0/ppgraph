import type { RouteRecordRaw } from "vue-router";

import { createWebHashHistory, createRouter } from "vue-router";

import DependenciesPage from "@/pages/DependenciesPage.vue";
import RelationsPage from "@/pages/RelationsPage.vue";
import FindingsPage from "@/pages/FindingsPage.vue";
import OverviewPage from "@/pages/OverviewPage.vue";
import ImpactPage from "@/pages/ImpactPage.vue";

/**
 * Hash history: the report is opened from disk, where there is no server to answer a path. The
 * hash also makes every state reopenable — select a list, copy the address, send it.
 *
 * Query parameters carry the rest of the state: `node` (selected node), `solution` (overview
 * scope), `verb` (impact: create | update | delete).
 */
const routes: RouteRecordRaw[] = [
  { path: "/", name: "overview", component: OverviewPage },
  { path: "/impact/:id", name: "impact", component: ImpactPage },
  { path: "/dependencies/:id", name: "dependencies", component: DependenciesPage },
  { path: "/findings/:findingId?", name: "findings", component: FindingsPage },
  { path: "/relations", name: "relations", component: RelationsPage },
];

// Work benches for building components against the sample report. Dead code in a production
// build, so the dynamic imports never reach the single file.
if (import.meta.env.DEV) {
  routes.push(
    { path: "/dev/kit", name: "dev-kit", component: () => import("@/pages/dev/KitPage.vue") },
    {
      path: "/dev/canvas",
      name: "dev-canvas",
      component: () => import("@/pages/dev/CanvasPage.vue"),
    },
    {
      path: "/dev/inspector",
      name: "dev-inspector",
      component: () => import("@/pages/dev/InspectorPage.vue"),
    },
    {
      path: "/dev/filters",
      name: "dev-filters",
      component: () => import("@/pages/dev/FiltersPage.vue"),
    },
  );
}

export const router = createRouter({ history: createWebHashHistory(), routes });
