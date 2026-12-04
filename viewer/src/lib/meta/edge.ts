import type { MessageKey } from "@shared/i18n/messages";
import type { EdgeKind } from "@shared/types";
import type { Component } from "vue";

import {
  FileQuestionMark,
  LinkHorizontal,
  FolderTree,
  PenLine,
  Phone,
  Trash,
  Copy,
  Eye,
  Zap,
} from "@lucide/vue";

import type { filters } from "@/i18n/de/filters";
import type { graph } from "@/i18n/de/graph";

/**
 * An edge kind the graph does not have: the link between two drawings of the same node, used when
 * a list belongs to several solutions. It exists only in the viewer and never in graph.json.
 */
export type ViewEdgeKind = "mirrors" | EdgeKind;

/** How an edge is drawn. Several kinds share a style; the legend lists styles, not kinds. */
export type EdgeStyle =
  "contains" | "trigger" | "unclear" | "delete" | "mirror" | "write" | "bind" | "call" | "read";

/** What the filter switches on and off. */
export type EdgeGroup =
  "contains" | "triggers" | "mirrors" | "unclear" | "writes" | "binds" | "calls" | "reads";

export interface EdgeMeta {
  style: EdgeStyle;
  group: EdgeGroup;
  icon: Component;
  /** The verb, from the shared catalogue ("triggers", "creates"). */
  verbKey: MessageKey;
}

export const EDGE_META: Record<ViewEdgeKind, EdgeMeta> = {
  triggers: { style: "trigger", group: "triggers", icon: Zap, verbKey: "verbTriggers" },
  creates: { style: "write", group: "writes", icon: PenLine, verbKey: "verbCreates" },
  updates: { style: "write", group: "writes", icon: PenLine, verbKey: "verbUpdates" },
  deletes: { style: "delete", group: "writes", icon: Trash, verbKey: "verbDeletes" },
  reads: { style: "read", group: "reads", icon: Eye, verbKey: "verbReads" },
  // "other" is an operation that could not be classified — often an HTTP request that may write.
  // It is its own category everywhere: neither a read (understates) nor a write (overstates).
  other: { style: "unclear", group: "unclear", icon: FileQuestionMark, verbKey: "verbOther" },
  uses: { style: "bind", group: "binds", icon: LinkHorizontal, verbKey: "verbUses" },
  calls: { style: "call", group: "calls", icon: Phone, verbKey: "verbCalls" },
  contains: { style: "contains", group: "contains", icon: FolderTree, verbKey: "verbContains" },
  mirrors: { style: "mirror", group: "mirrors", icon: Copy, verbKey: "verbMirrors" },
};

/** The token an edge stroke takes its colour from (see tokens.css). */
export type StrokeTone = "edge-subtle" | "edge-call" | "warning" | "edge" | "flow" | "app";

export interface StrokeSpec {
  tone: StrokeTone;
  width: number;
  /** SVG stroke-dasharray; absent for a solid line. */
  dash?: string;
  /** Arrowhead, a bar across the end (delete), or nothing (structural links). */
  marker: "arrow" | "none" | "bar";
}

/**
 * How each style is stroked. The canvas edges and every line sample (legend, filter) read this, so
 * the key can never disagree with the picture.
 *
 * Dashed means "reads", dotted means "may" (unclear access, app binding). A highlighted path is
 * drawn thicker, never dashed, so it cannot be mistaken for a read.
 */
export const STROKE: Record<EdgeStyle, StrokeSpec> = {
  trigger: { tone: "flow", width: 2, marker: "arrow" },
  write: { tone: "edge", width: 1.5, marker: "arrow" },
  delete: { tone: "edge", width: 1.5, marker: "bar" },
  read: { tone: "edge", width: 1.25, dash: "5 4", marker: "arrow" },
  unclear: { tone: "warning", width: 1.5, dash: "1.5 3", marker: "arrow" },
  bind: { tone: "app", width: 1.5, dash: "1.5 3", marker: "arrow" },
  call: { tone: "edge-call", width: 1.5, marker: "arrow" },
  contains: { tone: "edge-subtle", width: 1, marker: "none" },
  mirror: { tone: "edge-subtle", width: 1, dash: "2 3", marker: "none" },
};

/** Display order of the styles: the legend lists them in it. */
export const EDGE_STYLES: readonly EdgeStyle[] = [
  "trigger",
  "write",
  "delete",
  "read",
  "unclear",
  "bind",
  "call",
  "contains",
  "mirror",
];

/** What each line means, as the legend words it ("legt an · ändert"). */
export const EDGE_STYLE_LABEL_KEYS: Record<EdgeStyle, keyof typeof graph> = {
  trigger: "graphStyleTrigger",
  write: "graphStyleWrite",
  delete: "graphStyleDelete",
  read: "graphStyleRead",
  unclear: "graphStyleUnclear",
  bind: "graphStyleBind",
  call: "graphStyleCall",
  contains: "graphStyleContains",
  mirror: "graphStyleMirror",
};

/** The write kinds: the ones that can re-fire a trigger. */
export const WRITE_KINDS: readonly EdgeKind[] = ["creates", "updates", "deletes"];

/** Display order of the filter groups. `contains` and `mirrors` start switched off. */
export const EDGE_GROUPS: readonly EdgeGroup[] = [
  "triggers",
  "writes",
  "reads",
  "unclear",
  "binds",
  "calls",
  "contains",
  "mirrors",
];

export const EDGE_GROUPS_OFF_BY_DEFAULT: ReadonlySet<EdgeGroup> = new Set(["contains", "mirrors"]);

/** The groups the edge filter offers; the two that start off follow display toggles instead. */
export const FILTER_EDGE_GROUPS: readonly EdgeGroup[] = EDGE_GROUPS.filter(
  (group) => !EDGE_GROUPS_OFF_BY_DEFAULT.has(group),
);

export interface EdgeGroupMeta {
  /** The line the group is drawn with: its sample in the filter panel. */
  style: EdgeStyle;
  /** What the filter calls the group ("Schreibzugriff"). */
  labelKey: keyof typeof filters | MessageKey;
  /**
   * The inspector's section title, named after what the relation is to the node: a flow writing
   * into a list is "Schreibzugriff durch Cloud Flows" on the list (`in`) and "Schreibzugriff auf
   * Listen & Tabellen" on the flow (`out`). None for `contains` (the header names a list's site,
   * the site's answer its lists) and `mirrors` (they exist only on the canvas).
   */
  inKey?: MessageKey;
  outKey?: MessageKey;
}

export const EDGE_GROUP_META: Record<EdgeGroup, EdgeGroupMeta> = {
  triggers: {
    style: "trigger",
    labelKey: "uiEdgeTriggers",
    inKey: "uiSecStartedBy",
    outKey: "uiSecTriggers",
  },
  writes: {
    style: "write",
    labelKey: "uiEdgeWrites",
    inKey: "uiSecWritesInto",
    outKey: "uiSecWritesTo",
  },
  reads: {
    style: "read",
    labelKey: "uiEdgeReads",
    inKey: "uiSecReadsHere",
    outKey: "uiSecReadsFrom",
  },
  unclear: {
    style: "unclear",
    labelKey: "filtersGroupUnclear",
    inKey: "uiSecUndetermined",
    outKey: "uiSecUndetermined",
  },
  binds: {
    style: "bind",
    labelKey: "filtersGroupBinds",
    inKey: "uiSecUsedByApps",
    outKey: "uiSecUsesData",
  },
  calls: {
    style: "call",
    labelKey: "filtersGroupCalls",
    inKey: "uiSecCalledBy",
    outKey: "uiSecCallsTheseFlows",
  },
  contains: { style: "contains", labelKey: "uiEdgeContains" },
  mirrors: { style: "mirror", labelKey: "uiEdgeMirror" },
};
