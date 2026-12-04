import type { common as reference } from "../de/common";

export const common: Record<keyof typeof reference, string> = {
  commonUnresolved: "not resolved",
  commonSiteIs: "Site {site}",
  commonSolutionCount: "{count} solution|{count} solutions",
  commonVerbCreate: "Create",
  commonVerbUpdate: "Update",
  commonVerbDelete: "Delete",
  commonSeverityCritical: "Critical",
  commonSeverityWarning: "Warning",
  commonSeverityInfo: "Note",
  commonSeverityCriticalCount: "{count} critical",
  commonSeverityWarningCount: "{count} warning|{count} warnings",
  commonSeverityInfoCount: "{count} note|{count} notes",
  commonNeedsNewData: "Future · needs new data",
};
