import type { AggregateCanvasEdge } from "./aggregate-edge";
import type { RelationCanvasEdge } from "./relation-edge";

export * from "./aggregate-edge";
export * from "./canvas-markers";
export * from "./relation-edge";
export * from "./edge-label";
export * from "./edge-layer";

/** Every edge a GraphCanvas draws; `type` picks the component. */
export type CanvasEdge = AggregateCanvasEdge | RelationCanvasEdge;
