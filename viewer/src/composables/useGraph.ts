import { createInjectionState } from "@vueuse/core";

import type { Payload } from "@/lib/payload";

import { buildModel } from "@/lib/graph";

/**
 * The report the page was opened with. Provided once by App.vue from the embedded payload (or by a
 * test / dev page with a sample), read everywhere else.
 *
 * The model (indexes, solutions, findings) is derived once here, so no component recomputes it.
 */
const [provideGraph, injectGraph] = createInjectionState((payload: Payload) => ({
  graph: payload.graph,
  brand: payload.brand,
  locale: payload.graph.locale,
  model: buildModel(payload.graph),
}));

export { provideGraph };

export function useGraph(): NonNullable<ReturnType<typeof injectGraph>> {
  const state = injectGraph();
  if (!state) throw new Error("useGraph() needs provideGraph() in an ancestor (App.vue).");
  return state;
}
