import { markRaw } from "vue";

import type { SolutionCardCanvasNode } from "./solution-card-node";
import type { SectionCanvasNode } from "./section-node";
import type { EntityCanvasNode } from "./entity-node";
import type { GroupCanvasNode } from "./group-node";
import type { StackCanvasNode } from "./stack-node";
import type { ChipCanvasNode } from "./chip-node";
import type { TileCanvasNode } from "./tile-node";

import { SolutionCardNode } from "./solution-card-node";
import { SectionNode } from "./section-node";
import { EntityNode } from "./entity-node";
import { GroupNode } from "./group-node";
import { StackNode } from "./stack-node";
import { ChipNode } from "./chip-node";
import { TileNode } from "./tile-node";

export type { NodeRowData } from "./node-parts";
export * from "./solution-card-node";
export * from "./section-node";
export * from "./entity-node";
export * from "./group-node";
export * from "./stack-node";
export * from "./chip-node";
export * from "./tile-node";

/** Every node a GraphCanvas draws; `type` picks the component. */
export type CanvasNode =
  | SolutionCardCanvasNode
  | SectionCanvasNode
  | EntityCanvasNode
  | GroupCanvasNode
  | StackCanvasNode
  | ChipCanvasNode
  | TileCanvasNode;

export const nodeTypes = markRaw({
  entity: EntityNode,
  chip: ChipNode,
  section: SectionNode,
  solutionCard: SolutionCardNode,
  tile: TileNode,
  stack: StackNode,
  solutionGroup: GroupNode,
});
