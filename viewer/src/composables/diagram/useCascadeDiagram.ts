import type { Viewport } from "@xyflow/vue";
import type { ComputedRef } from "vue";

import { computed, watch, ref } from "vue";

import type { InspectorContext } from "@/components/inspector/inspector-panel";
import type { StageColumn } from "@/components/impact/stage-header";
import type { CanvasEdge } from "@/components/graph/edges";
import type { CanvasNode } from "@/components/graph/nodes";
import type { CascadeOutside } from "@/lib/graph";
import type { Size } from "@/lib/layout/geometry";

import { isDataSource, cascadePath, cascade } from "@/lib/graph";
import { useNavigation } from "@/composables/useNavigation";
import { layoutCascade } from "@/lib/layout/flow";
import { useGraph } from "@/composables/useGraph";
import { useT } from "@/composables/useT";

import { cascadeScene, resolveItem, stackOf } from "./cascade/scene";
import { useDiagramCanvas, useStable } from "./useDiagramCanvas";
import { cascadeEdges, cascadeNodes } from "./cascade/canvas";
import { useDiagramFilter } from "./useDiagramFilter";
import { stageColumns } from "./cascade/stages";
import { readableFit } from "./camera";
import { nodeLabel } from "./shared";

export interface CascadeDiagram {
  /** The changed list or table (route `id`). */
  nodeId: ComputedRef<string>;
  name: ComputedRef<string>;
  hasCascade: ComputedRef<boolean>;
  nodes: ComputedRef<CanvasNode[]>;
  edges: ComputedRef<CanvasEdge[]>;
  /** GraphCanvas `fitView`: readable, below the question and the stage header. */
  fitView: (screen: Size) => Viewport;
  stages: ComputedRef<StageColumn[]>;
  viewport: ComputedRef<Viewport>;
  width: ComputedRef<number>;
  outside: ComputedRef<CascadeOutside>;
  isInspectorOpen: ComputedRef<boolean>;
  inspector: ComputedRef<InspectorContext>;
  closeInspector: () => void;
  revealStage: (index: number) => void;
  onNodeClick: (id: string) => void;
  onPaneClick: () => void;
  onToggle: (id: string) => void;
}

/** Below the question (top 12, 32 high) and the stage header (30 high), with air around. */
const INSETS = { top: 98, right: 32, bottom: 32, left: 32 };

/** The impact view: what a write to the list or table sets off, stage by stage. */
export function useCascadeDiagram(): CascadeDiagram {
  const canvas = useDiagramCanvas();
  const { model, locale } = useGraph();
  const navigation = useNavigation();
  const filter = useDiagramFilter();
  const t = useT();

  const nodeId = computed(() => navigation.nodeId.value ?? "");
  const node = computed(() => model.nodes.get(nodeId.value));
  const result = computed(() => cascade(model, nodeId.value, navigation.verb.value));
  const selectedItem = computed(() => resolveItem(result.value, navigation.selectedId.value));

  // Stacks the reader folded or unfolded; untouched, only the one holding the selection is open.
  const folds = ref(new Map<string, boolean>());
  const expanded = computed(() => {
    const selected = stackOf(result.value, selectedItem.value);
    const ids = result.value.stacks.map(({ id }) => id);
    return new Set(ids.filter((id) => folds.value.get(id) ?? id === selected));
  });
  const scene = computed(() =>
    cascadeScene(result.value, model, { filter: filter.value, expanded: expanded.value }),
  );
  const layout = computed(() =>
    layoutCascade({
      stages: scene.value.stages,
      edges: scene.value.edges.map(({ id, from, to, style, count }) => ({
        id,
        from,
        to,
        key: style,
        count,
      })),
    }),
  );
  const path = computed(() => {
    if (selectedItem.value === null) return new Set<string>();
    return new Set(cascadePath(result.value, selectedItem.value).map(({ item }) => item.id));
  });

  const input = computed(() => ({
    model,
    scene: scene.value,
    layout: layout.value,
    path: path.value,
    t,
    locale,
  }));
  const nodes = useStable(() => cascadeNodes(input.value));
  const edges = useStable(() => cascadeEdges(input.value));
  const stages = computed(() => stageColumns(result.value, scene.value, layout.value.columns, t));

  function fitView(screen: Size): Viewport {
    return readableFit(layout.value.bounds, screen, INSETS);
  }

  // Another verb or node is another diagram: fitted again.
  watch(result, () => canvas.setViewport(fitView(canvas.size.value)));

  const isInspectorClosed = ref(false);
  watch(selectedItem, () => (isInspectorClosed.value = false));

  function onNodeClick(id: string): void {
    if (scene.value.stacks.has(id)) return onToggle(id);
    if (scene.value.items.has(id)) navigation.select(id);
  }

  function onToggle(id: string): void {
    folds.value = new Map([...folds.value, [id, !expanded.value.has(id)]]);
  }

  return {
    nodeId,
    name: computed(() => (node.value ? nodeLabel(node.value, t) : nodeId.value)),
    hasCascade: computed(() => (node.value ? isDataSource(node.value) : false)),
    nodes,
    edges,
    fitView,
    stages,
    viewport: canvas.viewport,
    width: computed(() => canvas.size.value.width),
    outside: computed(() => result.value.outside),
    isInspectorOpen: computed(() => !isInspectorClosed.value),
    inspector: computed(() => ({
      view: "impact",
      cascade: result.value,
      ...(selectedItem.value !== null && { item: selectedItem.value }),
    })),
    closeInspector: () => (isInspectorClosed.value = true),
    revealStage: (index) => {
      const column = layout.value.columns[index];
      if (!column) return;
      const { x, zoom } = canvas.viewport.value;
      const right = (column.x + column.width) * zoom + x;
      canvas.panBy({ x: canvas.size.value.width - INSETS.right - right, y: 0 });
    },
    onNodeClick,
    onPaneClick: () => {
      if (navigation.selectedId.value !== null) navigation.select(null);
    },
    onToggle,
  };
}
