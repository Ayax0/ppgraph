import type { Instances } from "./instances";
import type { SolutionCard } from "./cards";
import type { GraphModel } from "../model";

import { buildInstances } from "./instances";
import { buildCards } from "./cards";

export * from "./instances";
export * from "./cards";

/** Everything the overview canvas draws, at every zoom level. Derive once per model. */
export interface Overview extends Instances {
  cards: SolutionCard[];
}

export function buildOverview(model: GraphModel): Overview {
  const instances = buildInstances(model);
  return { ...instances, cards: buildCards(model, instances) };
}
