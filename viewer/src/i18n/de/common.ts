/**
 * Viewer wording — common. Keys start with "common" so they never collide with the shared report
 * catalogue (src/i18n), which the viewer also uses for node types, verbs and counts.
 * Plain text only: values are rendered as text, never as HTML.
 */
export const common = {
  // A list or table the environment references but the site does not have (any more).
  commonUnresolved: "nicht aufgelöst",
  commonSiteIs: "Site {site}",
  commonSolutionCount: "{count} Lösung|{count} Lösungen",
  // The three writes a trigger can react to; also the verb tabs of the impact view.
  commonVerbCreate: "Anlegen",
  commonVerbUpdate: "Ändern",
  commonVerbDelete: "Löschen",
  commonSeverityCritical: "Kritisch",
  commonSeverityWarning: "Warnung",
  commonSeverityInfo: "Hinweis",
  commonSeverityCriticalCount: "{count} kritisch",
  commonSeverityWarningCount: "{count} Warnung|{count} Warnungen",
  commonSeverityInfoCount: "{count} Hinweis|{count} Hinweise",
  // Marks a note about something the report cannot know yet.
  commonNeedsNewData: "Zukunft · braucht neue Daten",
} as const;
