import type { GraphNode, NodeType } from "@shared/types";
import type { Locale } from "@shared/i18n/messages";

import { NODE_TYPES } from "@/lib/meta";

import type { SolutionSummary, GraphModel } from "./model";

import { siteLabel, collator, fold } from "./util";
import { NO_SOLUTION } from "./model";

/** How the command palette groups results, in display order. */
export type SearchGroupKey = "flows" | "data" | "apps";

export const SEARCH_GROUPS: readonly SearchGroupKey[] = ["data", "flows", "apps"];

const GROUP_OF: Record<NodeType, SearchGroupKey> = {
  list: "data",
  table: "data",
  site: "data",
  flow: "flows",
  app: "apps",
};

export type SearchTarget =
  { kind: "solution"; solution: SolutionSummary } | { kind: "node"; node: GraphNode };

/** A label folded for comparison, remembering where each folded character came from. */
interface Folded {
  text: string;
  /** Original offset of each folded character, plus one past the end. */
  at: number[];
  /** Folded offsets where a word starts: after a separator, or at a camel-case hump. */
  starts: ReadonlySet<number>;
}

interface Entry {
  target: SearchTarget;
  group: SearchGroupKey;
  label: string;
  folded: Folded;
  /** Site label and solutions: found through them, a node ranks below every label match. */
  context: Folded[];
  order: number;
}

export interface SearchIndex {
  locale: Locale;
  entries: readonly Entry[];
}

export interface SearchHit {
  target: SearchTarget;
  label: string;
  /**
   * 0 exact, 1 prefix, 2 word prefix, 3 inside the label; 4 a word of its site or solution,
   * 5 anywhere in them.
   */
  rank: number;
  /** Where the query sits in the label, for the highlight; null when it matched elsewhere. */
  match: { start: number; end: number } | null;
}

export interface SearchGroup {
  key: SearchGroupKey;
  /** The best `limit` hits. */
  hits: SearchHit[];
  /** All hits in the group ("12 weitere Cloud Flows anzeigen"). */
  total: number;
}

/** Built once per model: every node by its label, site and solutions, and every solution. */
export function createSearchIndex(model: GraphModel): SearchIndex {
  const entries: Entry[] = model.graph.nodes.map((node) => {
    const site = siteLabel(model, node);
    return {
      target: { kind: "node", node },
      group: GROUP_OF[node.type],
      label: node.label,
      folded: foldMapped(node.label),
      context: [site, ...(node.solutions ?? [])]
        .filter((text) => text !== undefined)
        .map(foldMapped),
      order: NODE_TYPES.indexOf(node.type),
    };
  });
  for (const solution of model.solutions) {
    if (solution.id === NO_SOLUTION) continue;
    entries.push({
      target: { kind: "solution", solution },
      group: "apps",
      label: solution.name,
      folded: foldMapped(solution.name),
      context: [],
      order: NODE_TYPES.length,
    });
  }
  return { locale: model.graph.locale, entries };
}

/**
 * Case- and diacritic-insensitive; exact before prefix before word prefix before anywhere. Several
 * words must all be found. Groups without a hit are left out.
 */
export function search(index: SearchIndex, query: string, limit = 5): SearchGroup[] {
  const terms = fold(query).trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];

  const compare = collator(index.locale).compare;
  const hits = new Map<SearchGroupKey, { hit: SearchHit; order: number }[]>();
  for (const entry of index.entries) {
    const hit = score(entry, terms);
    if (!hit) continue;
    const list = hits.get(entry.group) ?? [];
    list.push({ hit, order: entry.order });
    hits.set(entry.group, list);
  }

  return SEARCH_GROUPS.flatMap((key) => {
    const found = hits.get(key) ?? [];
    if (found.length === 0) return [];
    found.sort(
      (a, b) => a.hit.rank - b.hit.rank || a.order - b.order || compare(a.hit.label, b.hit.label),
    );
    return [{ key, hits: found.slice(0, limit).map(({ hit }) => hit), total: found.length }];
  });
}

function score(entry: Entry, terms: readonly string[]): SearchHit | null {
  const hit = (rank: number, match: SearchHit["match"] = null): SearchHit => ({
    target: entry.target,
    label: entry.label,
    rank,
    match,
  });

  const query = terms.join(" ");
  const inLabel = locate(entry.folded, query);
  if (inLabel) return hit(inLabel.rank, highlight(entry.folded, inLabel.index, query.length));

  const inContext = entry.context
    .map((text) => locate(text, query)?.rank)
    .filter((rank) => rank !== undefined);
  if (inContext.length > 0) return hit(Math.min(...inContext) <= 2 ? 4 : 5);

  // Several words, each somewhere: "portal rebuild" finds "Portal | Rebuild search index".
  if (terms.length < 2) return null;
  const everywhere = [entry.folded, ...entry.context];
  if (terms.every((term) => entry.folded.text.includes(term))) return hit(3);
  if (terms.every((term) => everywhere.some((text) => text.text.includes(term)))) return hit(5);
  return null;
}

function locate(folded: Folded, query: string): { index: number; rank: number } | null {
  if (folded.text === query) return { index: 0, rank: 0 };
  if (folded.text.startsWith(query)) return { index: 0, rank: 1 };

  const first = folded.text.indexOf(query);
  if (first < 0) return null;
  for (let index = first; index >= 0; index = folded.text.indexOf(query, index + 1)) {
    if (folded.starts.has(index)) return { index, rank: 2 };
  }
  return { index: first, rank: 3 };
}

function highlight(folded: Folded, index: number, length: number): SearchHit["match"] {
  const start = folded.at[index];
  const end = folded.at[index + length];
  return start === undefined || end === undefined ? null : { start, end };
}

function foldMapped(label: string): Folded {
  let text = "";
  const at: number[] = [];
  const starts = new Set<number>();
  let offset = 0;
  let previous = "";
  for (const char of label) {
    if (isWordStart(previous, char)) starts.add(text.length);
    const folded = fold(char);
    for (let index = 0; index < folded.length; index++) at.push(offset);
    text += folded;
    offset += char.length;
    previous = char;
  }
  at.push(offset);
  return { text, at, starts };
}

const ALNUM = /[\p{L}\p{N}]/u;

function isWordStart(previous: string, char: string): boolean {
  if (!ALNUM.test(char)) return false;
  if (!previous || !ALNUM.test(previous)) return true;
  return /\p{Ll}/u.test(previous) && /\p{Lu}/u.test(char);
}
