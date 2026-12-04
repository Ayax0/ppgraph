import type { Viewport } from "@xyflow/vue";
import type { ComputedRef, Ref } from "vue";

import { useLocalStorage, until } from "@vueuse/core";
import { computed, nextTick, watch, ref } from "vue";

import type { ZoomLevel } from "@/composables/useSemanticZoom";
import type { CanvasEdge } from "@/components/graph/edges";
import type { CanvasNode } from "@/components/graph/nodes";
import type { Size } from "@/lib/layout/geometry";

import { layoutCards, layoutTiles } from "@/lib/layout/overview";
import { useNavigation } from "@/composables/useNavigation";
import { absoluteRects } from "@/lib/layout/rects";
import { useGraph } from "@/composables/useGraph";
import { bounds } from "@/lib/layout/geometry";
import { buildOverview } from "@/lib/graph";
import { useT } from "@/composables/useT";

import type { Insets } from "./camera";

import {
  overviewEdges,
  overviewNodes,
  selectedTiles,
  tileCanvas,
  tileInput,
} from "./overview/canvas";
import { overviewHighlight, solutionOfCard, overviewScene, stacksHolding } from "./overview/scene";
import { useDiagramCanvas, useStable } from "./useDiagramCanvas";
import { useDiagramFilter } from "./useDiagramFilter";
import { useDevModel } from "./dev/synthetic-graph";
import { overviewFit, topRects } from "./camera";

export interface OverviewDiagram {
  nodes: ComputedRef<CanvasNode[]>;
  edges: ComputedRef<CanvasEdge[]>;
  /** GraphCanvas `fitView`: opens and fits at a readable level, beside the environment card. */
  fitView: (screen: Size) => Viewport;
  selectedId: ComputedRef<string | null>;
  /** The environment card: open until the reader closes it, and remembered across visits. */
  isEnvironmentOpen: Ref<boolean>;
  clearSelection: () => void;
  onNodeClick: (id: string) => void;
  onPaneClick: () => void;
  onLevelChange: (level: ZoomLevel) => void;
}

const INSET = 16;
/** The environment card (`w-76`, `left-4`) and a gap after it. */
const BESIDE_ENVIRONMENT = 16 + 304 + 16;

/** The main view: every solution as a card (tiles when far out), the selection and its neighbours. */
export function useOverviewDiagram(): OverviewDiagram {
  const canvas = useDiagramCanvas();
  const model = import.meta.env.DEV ? useDevModel() : useGraph().model;
  const navigation = useNavigation();
  const t = useT();

  const overview = buildOverview(model);
  // Packing follows the window's shape once; a resize does not reshuffle the cards.
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  const level = ref<ZoomLevel>("compact");
  const expanded = ref(new Set<string>());
  const isEnvironmentOpen = useLocalStorage("ppgraph-environment-card", true);

  const filter = useDiagramFilter();

  // A string, so a selection that opens no other stack does not lay the cards out again.
  const expandedKey = computed(() =>
    [...new Set([...expanded.value, ...stacksHolding(overview, navigation.selectedId.value)])]
      .sort()
      .join("\n"),
  );

  const scene = computed(() =>
    overviewScene(overview, {
      scope: navigation.solution.value,
      filter: filter.value,
      expanded: new Set(expandedKey.value.split("\n")),
    }),
  );
  const cards = computed(() =>
    layoutCards({
      cards: scene.value.cards,
      edges: scene.value.edges.map(({ id, from, to }) => ({ id, from, to })),
      aspect,
    }),
  );
  const tiles = computed(() =>
    layoutTiles({ ...tileInput(model, overview, navigation.solution.value), aspect }),
  );
  const highlight = computed(() =>
    overviewHighlight(model, overview, scene.value, navigation.selectedId.value, filter.value),
  );
  const far = computed(() =>
    tileCanvas(
      model,
      overview,
      tiles.value,
      selectedTiles(overview, navigation.selectedId.value),
      t,
    ),
  );

  const nodes = useStable(() => {
    if (level.value === "far") return far.value.nodes;
    const input = { model, scene: scene.value, highlight: highlight.value, t };
    return overviewNodes({ ...input, layout: cards.value, level: level.value });
  });
  const edges = useStable(() => {
    if (level.value === "far") return far.value.edges;
    if (level.value === "compact") return [];
    return overviewEdges(cards.value, scene.value, highlight.value);
  });

  const insets = computed((): Insets => ({
    top: INSET,
    right: INSET,
    bottom: INSET,
    left: isEnvironmentOpen.value ? BESIDE_ENVIRONMENT : INSET,
  }));

  // Until the canvas has been fitted once, its level is the one of its initial 100 %.
  let isFitted = false;

  /** Picks the layout for the fitted view along with it, so no swap follows the zoom change. */
  function fitView(screen: Size): Viewport {
    const cardBounds = bounds([...topRects(cards.value).values()]);
    const tileBounds = bounds([...topRects(tiles.value).values()]);
    const fitted = overviewFit(cardBounds, tileBounds, screen, insets.value);
    level.value = fitted.level;
    isFitted = true;
    return fitted.viewport;
  }

  function onLevelChange(next: ZoomLevel): void {
    if (!isFitted || next === level.value) return;
    const wasFar = level.value === "far";
    level.value = next;
    if (wasFar === (next === "far")) return;
    const cardRects = topRects(cards.value);
    const tileRects = topRects(tiles.value);
    canvas.swapLayout(wasFar ? tileRects : cardRects, wasFar ? cardRects : tileRects);
  }

  // A new scope is a new picture: fitted, with every stack folded again.
  watch(navigation.solution, () => {
    expanded.value = new Set();
    canvas.setViewport(fitView(canvas.size.value));
  });

  // A chosen node is brought into view unless it is in it: one chosen elsewhere (palette,
  // breadcrumb, inspector link), or one clicked where the inspector then opens over it.
  watch(navigation.selectedId, async (id, previous) => {
    if (id === null || level.value === "far") return;
    // A first selection opens the inspector, which narrows the canvas only once it has rendered.
    if (previous === null) await until(canvas.size).changed({ timeout: 500 });
    else await nextTick();
    const [first] = highlight.value.selected;
    const rect = first === undefined ? undefined : absoluteRects(cards.value.nodes).get(first);
    if (rect) canvas.reveal(rect, insets.value);
  });

  function select(id: string | null): void {
    if (id !== navigation.selectedId.value) navigation.select(id);
  }

  function onNodeClick(id: string): void {
    const item = scene.value.items.get(id);
    if (item?.kind === "instance") return select(item.instance.node.id);
    if (item?.kind === "stack") {
      expanded.value = new Set([...expanded.value, id]);
      return;
    }
    const frame = scene.value.frames.get(id);
    if (frame?.kind === "section" && frame.site) return select(frame.site.node.id);
    // At far, a tile stands for its solution: choosing it narrows the overview to it.
    const solution = level.value === "far" ? solutionOfCard(id) : null;
    if (solution !== null) return navigation.openOverview(solution);
    select(null);
  }

  return {
    nodes,
    edges,
    fitView,
    selectedId: navigation.selectedId,
    isEnvironmentOpen,
    clearSelection: () => select(null),
    onNodeClick,
    onPaneClick: () => {
      expanded.value = new Set();
      select(null);
    },
    onLevelChange,
  };
}
