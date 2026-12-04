/**
 * Where each view lives in the route (see router/index.ts). Links take these as `to`,
 * `useNavigation` pushes them. A query value left undefined stays out of the address.
 */

import type { RouteLocationNamedRaw } from "vue-router";

import type { ImpactVerb } from "@/lib/meta";

/** The overview, scoped to a solution (all when absent), optionally with a node selected. */
export function overviewLocation(solution?: string | null, node?: string): RouteLocationNamedRaw {
  return { name: "overview", query: { solution: solution ?? undefined, node } };
}

export function impactLocation(id: string, verb: ImpactVerb = "update"): RouteLocationNamedRaw {
  return { name: "impact", params: { id }, query: { verb } };
}

export function dependenciesLocation(id: string): RouteLocationNamedRaw {
  return { name: "dependencies", params: { id } };
}

/** The findings list, with one finding open when given. */
export function findingLocation(id?: string): RouteLocationNamedRaw {
  return { name: "findings", params: { findingId: id } };
}

/** The relations table, narrowed to one node's relations when given. */
export function relationsLocation(node?: string): RouteLocationNamedRaw {
  return { name: "relations", query: { node } };
}
