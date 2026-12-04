import type { GraphNode } from "@shared/types";
import type { ComputedRef, Ref } from "vue";

import { createGlobalState } from "@vueuse/core";
import { computed, ref } from "vue";

import type {
  SearchGroupKey,
  SearchTarget,
  SearchGroup,
  SearchIndex,
  GraphModel,
} from "@/lib/graph";

import {
  createSearchIndex,
  SEARCH_GROUPS,
  isDataSource,
  ownSolution,
  siteLabel,
  nodeFacts,
  search,
} from "@/lib/graph";
import { NODE_META } from "@/lib/meta";

import type { Translate } from "./useT";

import { useSearchPalette } from "./useSearchPalette";
import { useNavigation } from "./useNavigation";
import { useGraph } from "./useGraph";
import { useT } from "./useT";

/** All groups, or one of them in full. */
export type SearchScope = SearchGroupKey | "all";

export const SEARCH_SCOPES: readonly SearchScope[] = ["all", ...SEARCH_GROUPS];

/**
 * Hits per group while every group is shown, few enough that the questions stay in view; a scope
 * (or "N weitere") shows its whole group.
 */
const PREVIEW_LIMIT = 2;

/** What the palette offers to answer about its best node hit. */
export type SearchQuestion = "rename" | "write" | "why";

/**
 * Query and scope live outside the palette, so a view can open it with a preset (a question that
 * asks for a list can open it on lists). The palette clears them when it closes.
 */
const useSearchState = createGlobalState(() => ({
  query: ref(""),
  scope: ref<SearchScope>("all"),
}));

const indexes = new WeakMap<GraphModel, SearchIndex>();

function indexOf(model: GraphModel): SearchIndex {
  const known = indexes.get(model);
  if (known) return known;
  const created = createSearchIndex(model);
  indexes.set(model, created);
  return created;
}

function questionsAbout(node: GraphNode): SearchQuestion[] {
  if (isDataSource(node)) return ["write", "rename"];
  if (node.type === "flow") return ["why", "rename"];
  return ["rename"];
}

export interface CommandSearch {
  query: Ref<string>;
  scope: Ref<SearchScope>;
  groups: ComputedRef<SearchGroup[]>;
  /** The best node hit; the questions are about it. */
  subject: ComputedRef<GraphNode | null>;
  questions: ComputedRef<SearchQuestion[]>;
  describe: (target: SearchTarget) => string;
  /** ↵: the overview, with the node selected or scoped to the solution. */
  open: (target: SearchTarget) => void;
  /** ⇧↵: the impact analysis of a list or table, the dependencies of anything else. */
  openAnalysis: (node: GraphNode) => void;
  ask: (question: SearchQuestion, node: GraphNode) => void;
  reset: () => void;
}

/** The command palette's search: ranked hits for the query, and where choosing one leads. */
export function useCommandSearch(): CommandSearch {
  const { model } = useGraph();
  const t = useT();
  const navigation = useNavigation();
  const { isOpen } = useSearchPalette();
  const { query, scope } = useSearchState();

  const groups = computed(() => {
    const all = scope.value === "all";
    const found = search(indexOf(model), query.value, all ? PREVIEW_LIMIT : Infinity);
    return all ? found : found.filter((group) => group.key === scope.value);
  });

  const subject = computed(() => {
    for (const group of groups.value) {
      const hit = group.hits.find((candidate) => candidate.target.kind === "node");
      if (hit?.target.kind === "node") return hit.target.node;
    }
    return null;
  });

  const questions = computed(() => (subject.value ? questionsAbout(subject.value) : []));

  function close(): void {
    isOpen.value = false;
  }

  return {
    query,
    scope,
    groups,
    subject,
    questions,
    describe: (target) => describeTarget(model, t, target),
    open: (target) => {
      if (target.kind === "solution") navigation.openOverview(target.solution.id);
      else navigation.openOverview(null, target.node.id);
      close();
    },
    openAnalysis: (node) => {
      if (isDataSource(node)) navigation.openImpact(node.id);
      else navigation.openDependencies(node.id);
      close();
    },
    ask: (question, node) => {
      if (question === "write") navigation.openImpact(node.id);
      else if (question === "rename") navigation.openDependencies(node.id);
      // The inspector of a selected flow answers why it runs.
      else navigation.openOverview(null, node.id);
      close();
    },
    reset: () => {
      query.value = "";
      scope.value = "all";
    },
  };
}

const SEPARATOR = " · ";

/**
 * The line under a hit: what it is and where it sits, as far as the report knows ("SharePoint-
 * Liste · Purchasing · in 2 Lösungen · triggert 11 Flows").
 */
export function describeTarget(model: GraphModel, t: Translate, target: SearchTarget): string {
  const parts =
    target.kind === "solution"
      ? [t("searchSolution"), t("searchObjects", { count: target.solution.nodeCount })]
      : describeNode(model, t, target.node);
  return parts.filter((part) => part !== undefined && part !== "").join(SEPARATOR);
}

function describeNode(model: GraphModel, t: Translate, node: GraphNode): (undefined | string)[] {
  const facts = nodeFacts(model, node.id);
  const type = t(NODE_META[node.type].labelKey);
  switch (node.type) {
    case "list":
    case "table":
      return [
        type,
        node.resolved === false ? t("commonUnresolved") : undefined,
        siteLabel(model, node),
        solutionsOf(t, node),
        facts.triggers ? t("searchTriggers", { count: facts.triggers }) : t("uiStartsNothing"),
      ];
    case "flow":
      return [
        node.state === "disabled" ? t("stateDisabled") : undefined,
        node.trigger?.label ?? t("uiTriggerUnknown"),
        labelOf(model, facts.source),
        conditionOf(t, node),
      ];
    case "app":
      return [
        type,
        ownSolution(node),
        facts.binds ? t("searchDataSources", { count: facts.binds }) : undefined,
        facts.calls ? t("searchFlows", { count: facts.calls }) : undefined,
      ];
    case "site":
      return [type, solutionsOf(t, node), t("countLists", { count: listsOn(model, node.id) })];
  }
}

function labelOf(model: GraphModel, id: undefined | string | null): undefined | string {
  return id ? model.nodes.get(id)?.label : undefined;
}

/** One solution by name; several by number, the names would not fit. */
function solutionsOf(t: Translate, node: GraphNode): undefined | string {
  const solutions = node.solutions ?? [];
  if (solutions.length > 1) return t("searchInSolutions", { count: solutions.length });
  return solutions[0];
}

function conditionOf(t: Translate, node: GraphNode): undefined | string {
  const conditions = node.trigger?.conditions ?? [];
  if (conditions.length === 0) return undefined;
  return t("searchOnlyIf", { condition: conditions.join(` ${t("uiAnd")} `) });
}

function listsOn(model: GraphModel, siteId: string): number {
  return (model.outgoing.get(siteId) ?? []).filter((edge) => edge.kind === "contains").length;
}
