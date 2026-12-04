import type { search as reference } from "../de/search";

export const search: Record<keyof typeof reference, string> = {
  searchTitle: "Command palette",
  searchDescription: "Find and open lists, tables, flows, apps and solutions",
  searchScope: "Search in",
  searchScopeAll: "All",
  searchScopeData: "Lists",
  searchScopeFlows: "Flows",
  searchScopeApps: "Apps",

  searchGroupData: "Lists & tables",
  searchGroupFlows: "Cloud flows",
  searchGroupApps: "Canvas apps & solutions",
  searchGroupQuestions: "Questions",
  searchMoreData: "Show {count} more list or table|Show {count} more lists & tables",
  searchMoreFlows: "Show {count} more cloud flow|Show {count} more cloud flows",
  searchMoreApps: "Show {count} more hit|Show {count} more apps & solutions",

  searchSolution: "Solution",
  searchObjects: "{count} object|{count} objects",
  searchInSolutions: "in {count} solution|in {count} solutions",
  searchTriggers: "triggers {count} flow|triggers {count} flows",
  searchOnlyIf: "only if {condition}",
  searchDataSources: "{count} data source|{count} data sources",
  searchFlows: "{count} flow|{count} flows",

  searchAskWrite: "What happens when I write to **{name}**?",
  searchAskRename: "What breaks when I rename **{name}**?",
  searchAskWhy: "Why does **{name}** run?",

  searchOpen: "Open",
  searchImpact: "Impact",
  searchDependencies: "Dependencies",
  searchKeyNavigate: "Navigate",
  searchKeyImpact: "What happens on a write?",
  searchKeyDependencies: "What breaks on a rename?",
  searchKeyClose: "Close",
  searchKeyEscape: "Esc",

  searchIdleTitle: "What are you looking for?",
  searchIdleText: "Name of a list, table, flow, app, site or solution",
  searchEmptyTitle: "No results",
  searchEmptyText: "Nothing is called “{query}”, and no site or solution either.",
};
