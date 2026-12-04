import type { LocationQueryValue } from "vue-router";
import type { ComputedRef } from "vue";

import { useRouter, useRoute } from "vue-router";
import { computed } from "vue";

import type { ImpactVerb } from "@/lib/meta";

import {
  dependenciesLocation,
  relationsLocation,
  overviewLocation,
  findingLocation,
  impactLocation,
} from "@/lib/navigation";
import { IMPACT_VERBS } from "@/lib/meta";

function single(value: LocationQueryValue[] | LocationQueryValue | undefined): string | null {
  const first = Array.isArray(value) ? value[0] : value;
  return first ?? null;
}

const isImpactVerb = (value: string | null): value is ImpactVerb =>
  IMPACT_VERBS.some((verb) => verb === value);

export interface Navigation {
  /** The node an impact or dependencies view is about (route `id`). */
  nodeId: ComputedRef<string | null>;
  /** The finding open in the findings view (route `findingId`). */
  findingId: ComputedRef<string | null>;
  selectedId: ComputedRef<string | null>;
  solution: ComputedRef<string | null>;
  verb: ComputedRef<ImpactVerb>;
  canGoBack: ComputedRef<boolean>;
  canGoForward: ComputedRef<boolean>;
  select: (id: string | null) => void;
  /** The overview, scoped to a solution (all when absent), optionally with a node selected. */
  openOverview: (solution?: string | null, node?: string) => void;
  openImpact: (id: string, verb?: ImpactVerb) => void;
  openDependencies: (id: string) => void;
  openFindings: (findingId?: string) => void;
  /** The relations table, narrowed to one node's relations when given. */
  openRelations: (node?: string) => void;
  back: () => void;
  forward: () => void;
}

/**
 * Every view change goes through here, so the route stays the one place navigation state lives.
 * Components never call the router themselves.
 */
export function useNavigation(): Navigation {
  const router = useRouter();
  const route = useRoute();

  // An optional param that is left out reads as "".
  const nodeId = computed(() => single(route.params.id) || null);
  const findingId = computed(() => single(route.params.findingId) || null);
  const selectedId = computed(() => single(route.query.node));
  const solution = computed(() => single(route.query.solution));
  const verb = computed(() => {
    const value = single(route.query.verb);
    return isImpactVerb(value) ? value : "update";
  });

  // vue-router keeps its neighbours in history.state; reading it on every route change keeps the
  // buttons in step without a store of our own.
  const historyState = computed(() => {
    void route.fullPath;
    const state: unknown = window.history.state;
    return typeof state === "object" && state !== null ? state : {};
  });
  const canGoBack = computed(
    () => "back" in historyState.value && Boolean(historyState.value.back),
  );
  const canGoForward = computed(
    () => "forward" in historyState.value && Boolean(historyState.value.forward),
  );

  return {
    nodeId,
    findingId,
    selectedId,
    solution,
    verb,
    canGoBack,
    canGoForward,
    select: (id) => router.push({ query: { ...route.query, node: id ?? undefined } }),
    openOverview: (scope, node) => router.push(overviewLocation(scope, node)),
    openImpact: (id, impactVerb) => router.push(impactLocation(id, impactVerb)),
    openDependencies: (id) => router.push(dependenciesLocation(id)),
    openFindings: (id) => router.push(findingLocation(id)),
    openRelations: (node) => router.push(relationsLocation(node)),
    back: () => router.back(),
    forward: () => router.forward(),
  };
}
