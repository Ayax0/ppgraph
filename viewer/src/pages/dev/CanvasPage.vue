<script setup lang="ts">
// Dev-only work bench (route /dev/canvas); never part of a production build. Section titles and
// buttons are component names and switches, not wording, so they are not in a catalogue.
//
// Query: `view` gallery | perf, `level` far | compact | detail | auto (gallery), `theme` light | dark;
// perf: `levels`, `edges` (see below).
import { useTemplateRef, computed, ref } from "vue";
import { useRouter, useRoute } from "vue-router";

import type { RelationEdgeData, CanvasEdge } from "@/components/graph/edges";
import type { NodeRowData, CanvasNode } from "@/components/graph/nodes";
import type { ZoomLevel } from "@/composables/useSemanticZoom";
import type { Point, Rect } from "@/lib/layout/geometry";
import type { EdgeStyle } from "@/lib/meta";

import {
  TableHeader,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Table,
} from "@/components/ui/table";
import { useDiagramCanvas } from "@/composables/diagram/useDiagramCanvas";
import { GraphCanvas } from "@/components/graph/graph-canvas";
import { CanvasNote } from "@/components/graph/canvas-note";
import { roundedPath } from "@/lib/layout/geometry";
import { useTheme } from "@/composables/useTheme";
import { Button } from "@/components/ui/button";
import { EDGE_STYLES } from "@/lib/meta";

const route = useRoute();
const router = useRouter();
const { store: theme } = useTheme();
const forced = (["light", "dark"] as const).find((value) => value === route.query.theme);
if (forced) theme.value = forced;

const LEVELS = ["far", "compact", "detail"] as const;

const view = computed(() => (route.query.view === "perf" ? "perf" : "gallery"));
const pinned = computed(() => LEVELS.find((level) => level === route.query.level));

function setQuery(query: Record<string, undefined | string>) {
  router.replace({ query: { ...route.query, ...query } });
}

// --- Geometry shared by the gallery and the synthetic graph --------------------------------------

/** Absolute rects of every node built so far, for routing edges between them. */
const rects = new Map<string, Rect>();

/** Position, size and parent of a node, from its absolute rect. */
function frame(id: string, x: number, y: number, width: number, height: number, parentId?: string) {
  const parent = parentId ? rects.get(parentId) : undefined;
  rects.set(id, { x, y, width, height });
  const position = { x: x - (parent?.x ?? 0), y: y - (parent?.y ?? 0) };
  return parentId ? { id, position, width, height, parentId } : { id, position, width, height };
}

function rectOf(id: string): Rect {
  const rect = rects.get(id);
  if (!rect) throw new Error(`No node ${id} placed yet.`);
  return rect;
}

/** Right side of one node to the left side of the other, with one vertical leg in between. */
function routeBetween(from: string, to: string): { path: string; labelAt: Point } {
  const a = rectOf(from);
  const b = rectOf(to);
  const start = { x: a.x + a.width, y: a.y + a.height / 2 };
  const end = { x: b.x, y: b.y + b.height / 2 };
  const midX = (start.x + end.x) / 2;
  const points = [start, { x: midX, y: start.y }, { x: midX, y: end.y }, end];
  return { path: roundedPath(points, 6), labelAt: { x: midX, y: (start.y + end.y) / 2 } };
}

function relation(
  id: string,
  source: string,
  target: string,
  data: Omit<RelationEdgeData, "labelAt" | "path">,
  routed = true,
): CanvasEdge {
  const geometry = routed ? routeBetween(source, target) : {};
  return { id, source, target, type: "relation", data: { ...geometry, ...data } };
}

// --- Gallery: every node in every state, every edge style ---------------------------------------

const expanded = ref(new Set(["stack-open", "group-open"]));
const clicked = ref<string>();

function rows(prefix: string, labels: string[], extra: Partial<NodeRowData>[] = []): NodeRowData[] {
  return labels.map((label, i) => ({
    id: `${prefix}-${i}`,
    label,
    type: "flow",
    ...extra[i],
  }));
}

function rowCardHeight(id: string, count: number) {
  return expanded.value.has(id) ? 44 + 3 + count * 30 + 2 : 46;
}

const gallery = computed(() => {
  rects.clear();
  const E = 44;
  const nodes: CanvasNode[] = [
    // Entities, two rows of five
    {
      ...frame("e-list", 0, 0, 210, E),
      type: "entity",
      data: { type: "list", label: "PurchaseRequests", sublabel: "Purchasing" },
    },
    {
      ...frame("e-table", 240, 0, 210, E),
      type: "entity",
      data: { type: "table", label: "Invoices", sublabel: "Finance", severity: "info" },
    },
    {
      ...frame("e-cond", 480, 0, 210, E),
      type: "entity",
      data: { type: "flow", label: "Create approval task", condition: "Action == 'Create'" },
    },
    {
      ...frame("e-dormant", 720, 0, 210, E),
      type: "entity",
      data: { type: "flow", label: "Archive nightly", sublabel: "off", state: "dormant" },
    },
    {
      ...frame("e-shared", 960, 0, 210, E),
      type: "entity",
      data: { type: "app", label: "Customer Portal", sublabel: "2 solutions", shared: true },
    },
    {
      ...frame("e-ghost", 0, 70, 210, E),
      type: "entity",
      data: { type: "list", label: "PurchaseRequests", state: "ghost", returns: true },
    },
    {
      ...frame("e-end", 240, 70, 210, E),
      type: "entity",
      data: { type: "list", label: "ArchivedRequests", sublabel: "no trigger", state: "end" },
    },
    {
      ...frame("e-unresolved", 480, 70, 210, E),
      type: "entity",
      data: { type: "list", label: "3f2c…91ab", sublabel: "site unknown", state: "unresolved" },
    },
    {
      ...frame("e-selected", 720, 70, 210, E),
      type: "entity",
      data: { type: "flow", label: "Send reminder", selected: true, severity: "critical" },
    },
    {
      ...frame("e-dimmed", 960, 70, 210, E),
      type: "entity",
      data: { type: "table", label: "Contacts", dimmed: true, severity: "warning" },
    },
    // Chips
    ...(
      [
        { label: "Tasks", count: 4 },
        { label: "3f2c…91ab", unresolved: true },
        { label: "Approvals", count: 12, selected: true },
        { label: "Archive", count: 1, dimmed: true },
        { label: "Requests", count: 7, severity: "warning" },
      ] as const
    ).map((data, i): CanvasNode => ({
      ...frame(`chip-${i}`, i * 240, 150, 150, 22),
      type: "chip",
      data: { type: "list", ...data },
    })),
    // Sections: a site with lists, a bucket with flows
    {
      ...frame("site", 0, 200, 560, 110),
      type: "section",
      data: { caption: "Purchasing", detail: "· 3 lists", type: "site", variant: "site" },
    },
    ...["Requests", "Approvals", "Vendors"].map((label, i): CanvasNode => ({
      ...frame(`site-${i}`, 16 + i * 180, 240, 150, 22, "site"),
      type: "chip",
      data: { type: "list", label, count: i + 1 },
    })),
    {
      ...frame("bucket", 600, 200, 570, 110),
      type: "section",
      data: { caption: "Flows", detail: "2", variant: "bucket" },
    },
    ...["Notify approver", "Escalate"].map((label, i): CanvasNode => ({
      ...frame(`bucket-${i}`, 600 + i * 250, 230, 210, E, "bucket"),
      type: "entity",
      data: { type: "flow", label },
    })),
    // Solution cards with children, and tiles
    {
      ...frame("card", 0, 350, 560, 230),
      type: "solutionCard",
      data: { title: "Purchase Requests", objectCount: 25, sharedCount: 2 },
    },
    {
      ...frame("card-flow", 16, 410, 200, E, "card"),
      type: "entity",
      data: { type: "flow", label: "Start approval" },
    },
    {
      ...frame("card-list", 340, 410, 200, E, "card"),
      type: "entity",
      data: { type: "list", label: "PurchaseRequests" },
    },
    {
      ...frame("card-app", 16, 480, 200, E, "card"),
      type: "entity",
      data: { type: "app", label: "Request App" },
    },
    {
      ...frame("card-table", 340, 480, 200, E, "card"),
      type: "entity",
      data: { type: "table", label: "Budgets", severity: "warning" },
    },
    {
      ...frame("card-2", 600, 350, 300, 230),
      type: "solutionCard",
      data: {
        title: "Contract Management",
        objectCount: 9,
        severity: "critical",
        findingCount: 2,
        selected: true,
      },
    },
    {
      ...frame("card-2-list", 650, 410, 200, E, "card-2"),
      type: "entity",
      data: { type: "list", label: "Contracts", shared: true },
    },
    ...(
      [
        { title: "Purchase Requests", objectCount: 25, counts: { list: 6, flow: 14, app: 2 } },
        {
          title: "Contract Management and Renewals",
          objectCount: 9,
          counts: { list: 3, flow: 5, app: 1 },
          severity: "critical",
          selected: true,
        },
        { title: "HR Onboarding", objectCount: 13, counts: { table: 4, flow: 9 } },
        { title: "Field Service", objectCount: 7, counts: { list: 2, flow: 5 }, dimmed: true },
      ] as const
    ).map((data, i): CanvasNode => ({
      ...frame(`tile-${i}`, 940 + (i % 2) * 140, 350 + Math.floor(i / 2) * 120, 104, 92),
      type: "tile",
      data: { ...data, severity: "severity" in data ? data.severity : undefined },
    })),
    // Stacks and groups
    {
      ...frame("stack-open", 0, 620, 230, rowCardHeight("stack-open", 3)),
      type: "stack",
      data: {
        type: "flow",
        title: "8 stage flows",
        subtitle: "one per StatusNumber",
        expanded: expanded.value.has("stack-open"),
        rows: rows(
          "stack",
          ["10 Requester revision", "20 Team lead check", "30 Approval"],
          [{}, { selected: true }, { dormant: true }],
        ),
      },
    },
    {
      ...frame("stack-closed", 260, 620, 230, rowCardHeight("stack-closed", 2)),
      type: "stack",
      data: {
        type: "list",
        title: "5 archive lists",
        expanded: expanded.value.has("stack-closed"),
        rows: rows("archive", ["Archive 2023", "Archive 2024"]).map((row) => ({
          ...row,
          type: "list",
        })),
      },
    },
    {
      ...frame("group-open", 520, 620, 250, rowCardHeight("group-open", 2)),
      type: "solutionGroup",
      data: {
        title: "HR Onboarding",
        detail: "2 Cloud Flows",
        expanded: expanded.value.has("group-open"),
        rows: rows(
          "group",
          ["Welcome email", "Reminder for open tasks"],
          [{ verb: "creates" }, { verb: "updates", selected: true }],
        ),
      },
    },
    {
      ...frame("group-closed", 800, 620, 250, rowCardHeight("group-closed", 1)),
      type: "solutionGroup",
      data: {
        title: "Field Service",
        detail: "1 Cloud Flow",
        selected: true,
        expanded: expanded.value.has("group-closed"),
        rows: rows("field", ["Dispatch"], [{ verb: "reads" }]),
      },
    },
    {
      ...frame("group-dim", 1080, 620, 200, 46),
      type: "solutionGroup",
      data: { title: "Sales", detail: "dimmed", expanded: false, dimmed: true, rows: [] },
    },
  ];

  // Edge styles: one pair of chips per style, then highlighted, bundled, labelled, dimmed.
  const pairs: { style: EdgeStyle; extra?: Partial<RelationEdgeData>; routed?: boolean }[] = [
    ...EDGE_STYLES.map((style) => ({ style })),
    { style: "trigger", extra: { highlighted: true } },
    { style: "read", extra: { highlighted: true } },
    { style: "unclear", extra: { highlighted: true } },
    { style: "write", extra: { count: 8, title: "8 flows create items" } },
    { style: "call", extra: { label: "calls" } },
    { style: "delete", extra: { dimmed: true } },
    { style: "write", routed: false },
  ];
  const edges: CanvasEdge[] = [
    relation("card-trigger", "card-list", "card-flow", { style: "trigger" }, false),
    relation("card-write", "card-flow", "card-table", { style: "write" }),
    relation("card-bind", "card-app", "card-list", { style: "bind" }),
    relation("card-cross", "card-flow", "card-2-list", { style: "write", highlighted: true }),
    relation("site-contains", "site-0", "site-1", { style: "contains" }),
    relation("cond-call", "e-cond", "e-dormant", { style: "call" }),
    relation("ghost-write", "e-ghost", "e-end", { style: "write", dimmed: true }),
    ...[
      { source: "tile-0", target: "tile-1", count: 4, highlighted: true },
      { source: "tile-0", target: "tile-3", count: 2 },
      { source: "tile-2", target: "tile-3", count: 6 },
    ].map(({ source, target, ...data }): CanvasEdge => ({
      id: `agg-${source}-${target}`,
      source,
      target,
      type: "aggregate",
      data,
    })),
  ];
  for (const [i, { style, extra, routed }] of pairs.entries()) {
    const x = (i % 4) * 300;
    const y = 800 + Math.floor(i / 4) * 50 + (routed === false ? 20 : 0);
    nodes.push(
      { ...frame(`from-${i}`, x, y, 90, 22), type: "chip", data: { type: "flow", label: style } },
      {
        ...frame(`to-${i}`, x + 180, routed === false ? y - 20 : y, 90, 22),
        type: "chip",
        data: { type: "list", label: "target" },
      },
    );
    edges.push(relation(`style-${i}`, `from-${i}`, `to-${i}`, { style, ...extra }, routed));
  }
  return { nodes, edges };
});

function toggle(id: string) {
  const next = new Set(expanded.value);
  if (!next.delete(id)) next.add(id);
  expanded.value = next;
}

// --- Performance harness ------------------------------------------------------------------------

/** Deterministic pseudo-random numbers, so every run draws the same graph. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SOLUTIONS = 30;
const CHILDREN = 487; // + 30 cards = 517 nodes
const EDGES = 1137;

function syntheticGraph() {
  rects.clear();
  const random = mulberry32(7);
  function pick<T>(items: readonly T[]): T {
    const item = items[Math.floor(random() * items.length)];
    if (item === undefined) throw new Error("Nothing to pick from.");
    return item;
  }
  const nodes: CanvasNode[] = [];
  const edges: CanvasEdge[] = [];
  const flows: string[][] = [];
  const stores: string[][] = [];

  for (let s = 0; s < SOLUTIONS; s++) {
    const count = Math.floor(CHILDREN / SOLUTIONS) + (s < CHILDREN % SOLUTIONS ? 1 : 0);
    const rowCount = Math.ceil(count / 2);
    const card = `s${s}`;
    const x = (s % 6) * 520;
    const y = Math.floor(s / 6) * 640;
    nodes.push({
      ...frame(card, x, y, 440, 56 + rowCount * 56),
      type: "solutionCard",
      data: {
        title: `Solution ${s + 1}`,
        objectCount: count,
        severity: s % 7 ? undefined : "warning",
        findingCount: 1,
      },
    });
    flows.push([]);
    stores.push([]);
    for (let c = 0; c < count; c++) {
      const id = `${card}-n${c}`;
      const left = c % 2 === 0;
      const type = left
        ? pick(["flow", "flow", "flow", "app"] as const)
        : pick(["list", "list", "table"] as const);
      nodes.push({
        ...frame(id, x + (left ? 16 : 228), y + 56 + Math.floor(c / 2) * 56, 196, 44, card),
        type: "entity",
        data: {
          type,
          label: `${type} ${s + 1}.${c + 1}`,
          sublabel: `Solution ${s + 1}`,
          severity: random() < 0.05 ? "critical" : undefined,
          state: type === "flow" && random() < 0.1 ? "dormant" : "default",
        },
      });
      (left ? flows : stores)[s]?.push(id);
    }
  }

  const styles: readonly EdgeStyle[] = [
    "write",
    "write",
    "trigger",
    "read",
    "read",
    "unclear",
    "bind",
    "call",
    "delete",
  ];
  for (let i = 0; edges.length < EDGES; i++) {
    const s = i % SOLUTIONS;
    // About 40 % inside a card, the rest across cards.
    const other = edges.length < 480 ? s : Math.floor(random() * SOLUTIONS);
    const from = pick(flows[s] ?? []);
    const to = pick(stores[other] ?? []);
    edges.push(relation(`x${i}`, from, to, { style: pick(styles) }));
  }
  return { nodes, edges };
}

const synthetic = syntheticGraph();
// Start value from the query (`edges=0`), so a script can compare runs.
const withEdges = ref(route.query.edges !== "0");
// The page's handle on the camera; the canvas on screen (gallery or perf) uses it.
const camera = useDiagramCanvas();
const perfRoot = useTemplateRef<HTMLElement>("perfRoot");

interface Run {
  level: ZoomLevel;
  zoom: number;
  edges: boolean;
  fps: number;
  p95: number;
  /** The longest frame right after jumping to the level: nodes switching between bar and box. */
  switchMs: number;
  /** Rendered after the run, in the DOM. */
  nodesInDom: number;
  edgesInDom: number;
}

const COLUMNS = [
  "level",
  "zoom",
  "edges",
  "fps",
  "p95",
  "switchMs",
  "nodesInDom",
  "edgesInDom",
] as const;

const ZOOMS: Record<ZoomLevel, number> = { far: 0.25, compact: 0.55, detail: 1 };
const DURATION = 3000;
const runs = ref<Run[]>([]);
const running = ref(false);

/** The longest frame within the next ms milliseconds. */
function longestFrame(ms: number): Promise<number> {
  let start = 0;
  let last = 0;
  let longest = 0;
  return new Promise((resolve) => {
    function step(now: number) {
      if (start) longest = Math.max(longest, now - last);
      else start = now;
      last = now;
      if (now - start < ms) requestAnimationFrame(step);
      else resolve(longest);
    }
    requestAnimationFrame(step);
  });
}

/** Pans to and fro for DURATION ms at a fixed zoom; returns the frame deltas. */
function pan(zoom: number): Promise<number[]> {
  const deltas: number[] = [];
  let start = 0;
  let last = 0;
  return new Promise((resolve) => {
    function step(now: number) {
      if (start) deltas.push(now - last);
      else start = now;
      last = now;
      const elapsed = now - start;
      const x = -200 - Math.sin((elapsed / DURATION) * Math.PI * 2) * 700;
      const y = -150 - Math.sin((elapsed / DURATION) * Math.PI) * 300;
      camera.setViewport({ x, y, zoom });
      if (elapsed < DURATION) requestAnimationFrame(step);
      else resolve(deltas);
    }
    requestAnimationFrame(step);
  });
}

async function runPerf() {
  running.value = true;
  // `?levels=compact` measures only some levels.
  const only = String(route.query.levels ?? "");
  for (const level of LEVELS.filter((level) => !only || only.includes(level))) {
    const zoom = ZOOMS[level];
    camera.setViewport({ x: -200, y: -150, zoom });
    const switchMs = await longestFrame(2000);
    const deltas = await pan(zoom);
    const sorted = [...deltas].sort((a, b) => a - b);
    const total = deltas.reduce((sum, d) => sum + d, 0);
    runs.value.push({
      level,
      zoom,
      edges: withEdges.value,
      fps: Math.round((deltas.length / total) * 1000 * 10) / 10,
      p95: Math.round((sorted[Math.floor(sorted.length * 0.95)] ?? 0) * 10) / 10,
      switchMs: Math.round(switchMs),
      nodesInDom: perfRoot.value?.querySelectorAll(".vue-flow__node").length ?? 0,
      edgesInDom: perfRoot.value?.querySelectorAll(".vue-flow__viewport > svg path").length ?? 0,
    });
  }
  running.value = false;
}
</script>

<template>
  <div class="flex h-svh flex-col bg-background text-foreground">
    <header class="flex flex-wrap items-center gap-2 border-b px-4 py-2 text-sm">
      <span class="mr-2 font-semibold">Canvas kit</span>
      <Button
        size="sm"
        :variant="view === 'gallery' ? 'secondary' : 'ghost'"
        @click="setQuery({ view: undefined })"
      >
        Gallery
      </Button>
      <Button
        size="sm"
        :variant="view === 'perf' ? 'secondary' : 'ghost'"
        @click="setQuery({ view: 'perf' })"
      >
        Performance
      </Button>
      <template v-if="view === 'gallery'">
        <span class="ml-4 text-muted-foreground">level</span>
        <Button
          v-for="level in [...LEVELS, undefined]"
          :key="level ?? 'auto'"
          size="sm"
          :variant="pinned === level ? 'secondary' : 'ghost'"
          @click="setQuery({ level })"
        >
          {{ level ?? "auto" }}
        </Button>
        <span class="ml-auto font-mono text-xs text-muted-foreground"
          >nodeClick: {{ clicked }}</span
        >
      </template>
      <template v-else>
        <Button size="sm" variant="outline" @click="withEdges = !withEdges">
          edges: {{ withEdges }}
        </Button>
        <Button size="sm" data-run :disabled="running" @click="runPerf">
          {{ running ? "running…" : "Run 3 × 3 s" }}
        </Button>
      </template>
    </header>

    <GraphCanvas
      v-if="view === 'gallery'"
      class="min-h-0 flex-1"
      :nodes="gallery.nodes"
      :edges="gallery.edges"
      :level="pinned"
      @node-click="clicked = $event"
      @pane-click="clicked = undefined"
      @toggle="toggle"
    >
      <template #note>
        <CanvasNote>
          <b class="font-medium">CanvasNote:</b>
          <span class="text-muted-foreground"> a hint above the controls.</span>
        </CanvasNote>
      </template>
    </GraphCanvas>

    <div v-else class="flex min-h-0 flex-1 flex-col">
      <div ref="perfRoot" class="min-h-0 flex-1">
        <GraphCanvas
          :key="String(withEdges)"
          :nodes="synthetic.nodes"
          :edges="withEdges ? synthetic.edges : []"
        />
      </div>
      <Table data-results class="border-t font-mono text-xs">
        <TableHeader>
          <TableRow>
            <TableHead v-for="column in COLUMNS" :key="column">{{ column }}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="(run, i) in runs" :key="i">
            <TableCell v-for="column in COLUMNS" :key="column">{{ run[column] }}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  </div>
</template>
