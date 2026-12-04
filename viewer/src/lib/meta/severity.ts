import type { Component } from "vue";

import { TriangleExclamationPoint, CircleExclamationPoint, Info } from "@lucide/vue";

import type { common } from "@/i18n/de/common";

/** How bad a finding is. Ordered: the inbox sorts by it. */
export type Severity = "critical" | "warning" | "info";

export const SEVERITIES: readonly Severity[] = ["critical", "warning", "info"];

/** The worst severity worth a marker; hints (info) would put one on half the diagram. */
export function attentionOf(counts: Record<Severity, number>): undefined | Severity {
  return SEVERITIES.find((severity) => severity !== "info" && counts[severity] > 0);
}

export interface SeverityMeta {
  icon: Component;
  /** "Kritisch" */
  labelKey: keyof typeof common;
  /** "1 kritisch", "2 Warnungen" */
  countKey: keyof typeof common;
}

export const SEVERITY_META: Record<Severity, SeverityMeta> = {
  critical: {
    icon: CircleExclamationPoint,
    labelKey: "commonSeverityCritical",
    countKey: "commonSeverityCriticalCount",
  },
  warning: {
    icon: TriangleExclamationPoint,
    labelKey: "commonSeverityWarning",
    countKey: "commonSeverityWarningCount",
  },
  info: { icon: Info, labelKey: "commonSeverityInfo", countKey: "commonSeverityInfoCount" },
};
