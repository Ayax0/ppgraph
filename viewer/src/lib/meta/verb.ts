import type { TriggerClass, EdgeKind } from "@shared/types";

import type { common } from "@/i18n/de/common";

/** A write that can start a flow: what the impact view asks about ("Was passiert bei «Ändern»?"). */
export type ImpactVerb = "create" | "delete" | "update";

export const IMPACT_VERBS: readonly ImpactVerb[] = ["create", "update", "delete"];

/** The write each impact verb stands for. */
export const IMPACT_WRITE: Record<ImpactVerb, EdgeKind> = {
  create: "creates",
  update: "updates",
  delete: "deletes",
};

/** The impact verb a write stands for; none for reads, triggers and every other kind. */
export function verbOfWrite(kind: EdgeKind): ImpactVerb | undefined {
  return IMPACT_VERBS.find((verb) => IMPACT_WRITE[verb] === kind);
}

/** The impact verbs a set of writes stands for, in display order ("Anlegen · Ändern"). */
export function verbsOf(kinds: readonly EdgeKind[]): ImpactVerb[] {
  return IMPACT_VERBS.filter((verb) => kinds.includes(IMPACT_WRITE[verb]));
}

export const VERB_LABEL_KEYS: Record<ImpactVerb, keyof typeof common> = {
  create: "commonVerbCreate",
  update: "commonVerbUpdate",
  delete: "commonVerbDelete",
};

/**
 * Which writes start a trigger of each class. Calls, schedules and events react to none of them,
 * so a flow triggered that way never continues a cascade.
 */
export const TRIGGER_VERBS: Record<TriggerClass, readonly ImpactVerb[]> = {
  create: ["create"],
  update: ["update"],
  delete: ["delete"],
  createOrUpdate: ["create", "update"],
  createOrDelete: ["create", "delete"],
  updateOrDelete: ["update", "delete"],
  anyChange: ["create", "update", "delete"],
  call: [],
  schedule: [],
  event: [],
  unknown: [],
};
