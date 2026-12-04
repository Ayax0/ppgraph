import type { Viewport } from "@xyflow/vue";
import type { ComputedRef } from "vue";

import { computed, watch, ref } from "vue";

import type { CanvasEdge } from "@/components/graph/edges";
import type { CanvasNode } from "@/components/graph/nodes";
import type { Size } from "@/lib/layout/geometry";

import { useNavigation } from "@/composables/useNavigation";
import { neighbourhood, isDataSource } from "@/lib/graph";
import { useGraph } from "@/composables/useGraph";
import { layoutFocus } from "@/lib/layout/flow";
import { useT } from "@/composables/useT";

import { memberHeight, focusEdges, focusNodes } from "./focus/canvas";
import { useDiagramCanvas, useStable } from "./useDiagramCanvas";
import { useDiagramFilter } from "./useDiagramFilter";
import { focusScene } from "./focus/scene";
import { readableFit } from "./camera";
import { nodeLabel } from "./shared";

export interface FocusDiagram {
  /** The node in the centre (route `id`). */
  nodeId: ComputedRef<string>;
  name: ComputedRef<string>;
  hasCascade: ComputedRef<boolean>;
  nodes: ComputedRef<CanvasNode[]>;
  edges: ComputedRef<CanvasEdge[]>;
  fitView: (screen: Size) => Viewport;
  /** What the inspector shows: the selected neighbour, else the centre. */
  inspectedId: ComputedRef<string>;
  isInspectorOpen: ComputedRef<boolean>;
  closeInspector: () => void;
  onNodeClick: (id: string) => void;
  onPaneClick: () => void;
  onToggle: (id: string) => void;
}

/** Below the question (top 12, 32 high), with air around. */
const INSETS = { top: 60, right: 32, bottom: 32, left: 32 };

/** The dependencies view: what hangs on one node, its direct neighbours only. */
export function useFocusDiagram(): FocusDiagram {
  const canvas = useDiagramCanvas();
  const { model, locale } = useGraph();
  const navigation = useNavigation();
  const filter = useDiagramFilter();
  const t = useT();

  const nodeId = computed(() => navigation.nodeId.value ?? "");
  const hood = computed(() => neighbourhood(model, nodeId.value));
  const collapsed = ref(new Set<string>());
  const heightOf = memberHeight(model, t, locale);

  const scene = computed(() => {
    if (!hood.value) return null;
    const options = { filter: filter.value, collapsed: collapsed.value, heightOf };
    return focusScene(model, hood.value, options);
  });
  const layout = computed(() => {
    if (!scene.value) return null;
    const { centre, frame, left, right, edges } = scene.value;
    return layoutFocus({
      centre: { id: centre.id },
      ...(frame && { frame: frame.id }),
      left,
      right,
      edges: edges.map(({ id, from, to, style, count }) => ({ id, from, to, key: style, count })),
    });
  });
  // A neighbour of this node; anything else in the query (or the centre) selects nothing here.
  const selected = computed(() => {
    const id = navigation.selectedId.value;
    return id !== null && scene.value?.members.has(id) ? id : null;
  });

  const input = computed(() => {
    if (!scene.value || !layout.value) return null;
    return { model, scene: scene.value, layout: layout.value, selected: selected.value, t, locale };
  });
  const nodes = useStable(() => (input.value ? focusNodes(input.value) : []));
  const edges = useStable(() => (input.value ? focusEdges(input.value) : []));

  function fitView(screen: Size): Viewport {
    const bounds = layout.value?.bounds ?? { x: 0, y: 0, width: 1, height: 1 };
    return readableFit(bounds, screen, INSETS);
  }

  watch(nodeId, () => canvas.setViewport(fitView(canvas.size.value)));

  const isInspectorClosed = ref(false);
  watch(selected, () => (isInspectorClosed.value = false));

  function onToggle(id: string): void {
    const next = new Set(collapsed.value);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    collapsed.value = next;
  }

  return {
    nodeId,
    name: computed(() => (hood.value ? nodeLabel(hood.value.node, t) : nodeId.value)),
    hasCascade: computed(() => (hood.value ? isDataSource(hood.value.node) : false)),
    nodes,
    edges,
    fitView,
    inspectedId: computed(() => selected.value ?? nodeId.value),
    isInspectorOpen: computed(() => !isInspectorClosed.value),
    closeInspector: () => (isInspectorClosed.value = true),
    onNodeClick: (id) => {
      if (scene.value?.groups.has(id)) return onToggle(id);
      if (scene.value?.members.has(id)) return navigation.select(id);
      if (id === nodeId.value && selected.value !== null) navigation.select(null);
    },
    onPaneClick: () => {
      if (navigation.selectedId.value !== null) navigation.select(null);
    },
    onToggle,
  };
}
