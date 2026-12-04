/**
 * Viewer wording — shell. Keys start with "shell" so they never collide with the shared report
 * catalogue (src/i18n), which the viewer also uses for node types, verbs and counts.
 * Plain text only: values are rendered as text, never as HTML.
 */
export const shell = {
  shellNavigation: "Navigation",
  shellGroupView: "Ansicht",
  shellGroupSolutions: "Lösungen",
  shellFindings: "Befunde",
  shellRelations: "Beziehungen",
  shellImpact: "Impact-Analyse",
  shellDependencies: "Abhängigkeiten",
  // Tenant and environment as one name: "Contoso AG · Production".
  shellEnvironment: "{tenant} · {environment}",
  // A report built with --solution: what it was narrowed to, comma-separated.
  shellScope: "Lösung {solutions}",
  shellBreadcrumb: "Pfad",
  shellBack: "Zurück",
  shellForward: "Vorwärts",
  shellKeyCtrl: "Strg",
  shellSidebarExpand: "Seitenleiste ausklappen",
  shellSidebarCollapse: "Seitenleiste einklappen",
  shellSourcesAllRead: "Alle {count} Quellen gelesen",
  shellSourcesSomeRead: "{ok} von {count} Quellen gelesen",
  shellGeneratedAt: "Stand {date}",
  shellTheme: "Farbschema",
  shellThemeIs: "Farbschema: {mode}",
  shellThemeLight: "Hell",
  shellThemeDark: "Dunkel",
  shellThemeAuto: "System",
} as const;
