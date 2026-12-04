import type { Component } from "vue";

import { CircleExclamationPoint, LinkBroken, PowerOff, RotateCw, Copy } from "@lucide/vue";

import type { findings } from "@/i18n/de/findings";

import type { Severity } from "./severity";

/** What a finding is about; decides its severity, icon and wording. */
export type FindingKind =
  | "unguardedSelfTrigger"
  | "guardedSelfTrigger"
  | "unresolvedList"
  | "disabledFlow"
  | "sharedSource"
  | "deadTrigger";

type FindingsKey = keyof typeof findings;

export interface FindingMeta {
  /** The single source of a kind's severity: detection reads it from here. */
  severity: Severity;
  icon: Component;
  titleKey: FindingsKey;
  /** What is wrong and why it matters, for the finding's detail. */
  textKey: FindingsKey;
  /** What to do about it ("Abhilfe"). */
  remedyKey: FindingsKey;
  /**
   * Comes by the dozen and says the same thing each time: the findings list folds the kind into
   * one row ("Selbst-Trigger mit Bedingung · 12") that lists its members.
   */
  grouped: boolean;
}

export const FINDING_META: Record<FindingKind, FindingMeta> = {
  unguardedSelfTrigger: {
    severity: "critical",
    icon: RotateCw,
    titleKey: "findingsUnguardedSelfTrigger",
    textKey: "findingsUnguardedSelfTriggerText",
    remedyKey: "findingsUnguardedSelfTriggerRemedy",
    grouped: false,
  },
  unresolvedList: {
    severity: "warning",
    icon: LinkBroken,
    titleKey: "findingsUnresolvedList",
    textKey: "findingsUnresolvedListText",
    remedyKey: "findingsUnresolvedListRemedy",
    grouped: false,
  },
  deadTrigger: {
    severity: "warning",
    icon: CircleExclamationPoint,
    titleKey: "findingsDeadTrigger",
    textKey: "findingsDeadTriggerText",
    remedyKey: "findingsDeadTriggerRemedy",
    grouped: false,
  },
  sharedSource: {
    severity: "info",
    icon: Copy,
    titleKey: "findingsSharedSource",
    textKey: "findingsSharedSourceText",
    remedyKey: "findingsSharedSourceRemedy",
    grouped: true,
  },
  disabledFlow: {
    severity: "info",
    icon: PowerOff,
    titleKey: "findingsDisabledFlow",
    textKey: "findingsDisabledFlowText",
    remedyKey: "findingsDisabledFlowRemedy",
    grouped: false,
  },
  guardedSelfTrigger: {
    severity: "info",
    icon: RotateCw,
    titleKey: "findingsGuardedSelfTrigger",
    textKey: "findingsGuardedSelfTriggerText",
    remedyKey: "findingsGuardedSelfTriggerRemedy",
    grouped: true,
  },
};

/** Display order within a severity; the findings list groups by it. */
export const FINDING_KINDS: readonly FindingKind[] = [
  "unguardedSelfTrigger",
  "unresolvedList",
  "deadTrigger",
  "sharedSource",
  "disabledFlow",
  "guardedSelfTrigger",
];
