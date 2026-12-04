import type { CascadeWrite, CascadeStep, GraphEdge, EdgeKind } from "@shared/types";

import type { ImpactVerb } from "@/lib/meta";

import { IMPACT_WRITE } from "@/lib/meta";

import type { GraphModel } from "./model";
import type { Role } from "./relations";

import { refiresOf, sortKinds, collator, push } from "./util";
import { neighbourhood } from "./relations";
import { collapseStacks } from "./stacks";

/**
 * Why the chain stops at a written list or table: it is already further up this chain ("zurück in
 * die Kette"), nothing triggers on it ("kein Trigger"), or its triggers do not listen for this
 * write (a "when created" flow and an update).
 */
export type CascadeEnd = "notRefired" | "noTrigger" | "cycle";

interface CascadeItem {
  /** Unique within the cascade: one list or flow can appear in several columns. */
  id: string;
  nodeId: string;
  /** 0 is the changed node; odd columns hold flows, even ones the lists and tables they write. */
  column: number;
}

export interface CascadeSource extends CascadeItem {
  role: "source";
}

export interface CascadeFlow extends CascadeItem {
  role: "flow";
  /** The trigger, as the report words it ("item created or modified"). */
  on: string | null;
  conditions: readonly string[];
  /** The writes that start it ("nur bei Anlegen" when that is only `creates`). */
  refiredBy: readonly EdgeKind[];
  /** Triggered by the changed node, but not by this verb: shown in stage 1, not followed. */
  skipped: boolean;
  /** The chain goes on beyond what the report followed. */
  truncated: boolean;
  /** The stack it is collapsed into, if any. */
  stack: string | null;
}

export interface CascadeTarget extends CascadeItem {
  role: "target";
  end: CascadeEnd | null;
}

export type CascadeNode = CascadeSource | CascadeTarget | CascadeFlow;

export interface CascadeEdge {
  id: string;
  from: string;
  to: string;
  /** `triggers` into a flow; the write verbs into a list or table. */
  kinds: EdgeKind[];
  actions: string[];
}

export interface CascadeStack {
  id: string;
  column: number;
  /** Flow item ids, by label. */
  members: string[];
  shared: string[];
  field: string | null;
}

export interface CascadeColumn {
  index: number;
  role: "targets" | "source" | "flows";
  /** "Stufe 2": the flow stage, from 1; null for the other columns. */
  stage: number | null;
  /** Item ids in display order: by label, a stack's members together, skipped flows last. */
  items: string[];
}

export interface CascadeSummary {
  /** Flows the change starts directly. */
  direct: number;
  /** Flow stages the chain reaches. */
  depth: number;
  /** Distinct flows anywhere in the chain. */
  flows: number;
  /** Writes that lead back into the chain. */
  cycles: number;
  /** The flows those writes start again, and the ones among them without a trigger condition. */
  restarted: string[];
  unguarded: string[];
  /** Somewhere the chain is longer than the report followed it. */
  truncated: boolean;
}

/** What touches the node without being part of its cascade: the note below the diagram. */
export interface CascadeOutside {
  writers: string[];
  unclear: string[];
  readers: string[];
  apps: string[];
}

export interface Cascade {
  /** The changed list or table. Its item comes first in `nodes`. */
  source: string;
  verb: ImpactVerb;
  nodes: CascadeNode[];
  edges: CascadeEdge[];
  columns: CascadeColumn[];
  stacks: CascadeStack[];
  summary: CascadeSummary;
  outside: CascadeOutside;
}

export interface CascadePathStep {
  item: CascadeNode;
  /** How the chain got here: the change at the source, `triggers` into a flow, writes into a list. */
  kinds: readonly EdgeKind[];
}

/**
 * What happens when `verb` hits the list or table: the report's cascade (`graph.cascades`), laid
 * out in columns. Only the first stage depends on the verb — below it, each write already only
 * continues into the triggers that listen for it.
 */
export function cascade(model: GraphModel, sourceId: string, verb: ImpactVerb): Cascade {
  const items = new Map<string, CascadeNode>();
  const edges = new Map<string, CascadeEdge>();
  const source: CascadeSource = {
    role: "source",
    id: itemId(0, sourceId),
    nodeId: sourceId,
    column: 0,
  };
  items.set(source.id, source);

  const link = (
    from: string,
    to: string,
    kinds: EdgeKind[],
    actions: readonly string[] = [],
  ): void => {
    const id = `${from}->${to}`;
    const edge = edges.get(id) ?? { id, from, to, kinds: [], actions: [] };
    edge.kinds = sortKinds([...edge.kinds, ...kinds]);
    edge.actions = [...new Set([...edge.actions, ...actions])];
    edges.set(id, edge);
  };

  const flowItem = (
    step: CascadeStep,
    listId: string,
    column: number,
    skipped: boolean,
  ): CascadeFlow => {
    const id = itemId(column, step.flow);
    const known = items.get(id);
    if (known?.role === "flow") {
      known.truncated ||= Boolean(step.truncated);
      return known;
    }
    const flow: CascadeFlow = {
      role: "flow",
      id,
      nodeId: step.flow,
      column,
      on: step.on ?? null,
      conditions: step.conditions,
      refiredBy: refiresOf(triggerEdge(model, listId, step.flow)),
      skipped,
      truncated: Boolean(step.truncated),
      stack: null,
    };
    items.set(id, flow);
    return flow;
  };

  const targetItem = (write: CascadeWrite, column: number): CascadeTarget => {
    const id = write.cycle ? `${itemId(column, write.list)}|cycle` : itemId(column, write.list);
    const known = items.get(id);
    if (known?.role === "target") return known;
    const target: CascadeTarget = {
      role: "target",
      id,
      nodeId: write.list,
      column,
      end: write.cycle ? "cycle" : null,
    };
    items.set(id, target);
    return target;
  };

  const visit = (step: CascadeStep, listId: string, column: number): CascadeFlow => {
    const flow = flowItem(step, listId, column, false);
    for (const write of step.writes) {
      const target = targetItem(write, column + 1);
      link(flow.id, target.id, [write.verb], write.actions);
      for (const next of write.next)
        link(target.id, visit(next, write.list, column + 2).id, ["triggers"]);
    }
    return flow;
  };

  const change = IMPACT_WRITE[verb];
  for (const step of model.graph.cascades[sourceId] ?? []) {
    const fires = refiresOf(triggerEdge(model, sourceId, step.flow)).includes(change);
    if (fires) link(source.id, visit(step, sourceId, 1).id, ["triggers"]);
    else flowItem(step, sourceId, 1, true);
  }

  const nodes = [...items.values()];
  const edgeList = [...edges.values()];
  markEnds(model, nodes, edgeList);
  const { columns, stacks } = arrange(model, nodes, edgeList);
  return {
    source: sourceId,
    verb,
    nodes,
    edges: edgeList,
    columns,
    stacks,
    summary: summarise(model, nodes, edgeList),
    outside: outside(model, sourceId),
  };
}

/** The steps from the changed node to an item of the cascade, for the path stepper. */
export function cascadePath(result: Cascade, targetId: string): CascadePathStep[] {
  const items = new Map(result.nodes.map((item) => [item.id, item]));
  const outgoing = new Map<string, CascadeEdge[]>();
  for (const edge of result.edges) push(outgoing, edge.from, edge);

  const [source] = result.nodes;
  if (!source || !items.has(targetId)) return [];

  // Breadth first, so the path is a shortest one and the same one every time.
  const via = new Map<string, CascadeEdge | null>([[source.id, null]]);
  const queue = [source.id];
  for (let index = 0; index < queue.length && !via.has(targetId); index++) {
    for (const edge of outgoing.get(queue[index] ?? "") ?? []) {
      if (via.has(edge.to)) continue;
      via.set(edge.to, edge);
      queue.push(edge.to);
    }
  }
  if (!via.has(targetId)) return [];

  const steps: CascadePathStep[] = [];
  let id: undefined | string = targetId;
  while (id !== undefined) {
    const item = items.get(id);
    if (!item) break;
    const edge = via.get(id);
    steps.unshift({ item, kinds: edge ? edge.kinds : [IMPACT_WRITE[result.verb]] });
    id = edge?.from;
  }
  return steps;
}

function itemId(column: number, nodeId: string): string {
  return `${column}|${nodeId}`;
}

function triggerEdge(model: GraphModel, listId: string, flowId: string): GraphEdge | undefined {
  return model.outgoing.get(listId)?.find((edge) => edge.kind === "triggers" && edge.to === flowId);
}

/** Why the chain stops at each written list that nothing continues from. */
function markEnds(model: GraphModel, nodes: CascadeNode[], edges: readonly CascadeEdge[]): void {
  const continues = new Set(edges.map((edge) => edge.from));
  for (const item of nodes) {
    if (item.role !== "target" || item.end !== null || continues.has(item.id)) continue;
    const triggered = model.outgoing.get(item.nodeId)?.some((edge) => edge.kind === "triggers");
    item.end = triggered ? "notRefired" : "noTrigger";
  }
}

function arrange(
  model: GraphModel,
  nodes: CascadeNode[],
  edges: readonly CascadeEdge[],
): { columns: CascadeColumn[]; stacks: CascadeStack[] } {
  const compare = collator(model.graph.locale).compare;
  const label = (item: CascadeNode): string => model.nodes.get(item.nodeId)?.label ?? item.nodeId;
  const byColumn = new Map<number, CascadeNode[]>();
  for (const item of nodes) push(byColumn, item.column, item);

  const columns: CascadeColumn[] = [];
  const stacks: CascadeStack[] = [];
  for (const [index, members] of [...byColumn].sort(([a], [b]) => a - b)) {
    const sorted = members.sort((a, b) => compare(label(a), label(b)) || a.id.localeCompare(b.id));
    if (index % 2 === 0) {
      columns.push({
        index,
        role: index === 0 ? "source" : "targets",
        stage: null,
        items: sorted.map((item) => item.id),
      });
      continue;
    }

    const flows = sorted.filter((item): item is CascadeFlow => item.role === "flow");
    const live = flows.filter((flow) => !flow.skipped);
    const order: string[] = [];
    const signature = flowSignature(edges);
    for (const entry of collapseStacks(live, {
      signature,
      conditions: (flow) => flow.conditions,
      id: (first) => `${first.id}|stack`,
    })) {
      if (entry.kind === "single") {
        order.push(entry.item.id);
        continue;
      }
      for (const member of entry.members) member.stack = entry.id;
      stacks.push({
        id: entry.id,
        column: index,
        members: entry.members.map((flow) => flow.id),
        shared: entry.shared,
        field: entry.field,
      });
      order.push(...entry.members.map((flow) => flow.id));
    }
    order.push(...flows.filter((flow) => flow.skipped).map((flow) => flow.id));
    columns.push({ index, role: "flows", stage: (index + 1) / 2, items: order });
  }
  return { columns, stacks };
}

/** Flows that come from the same list, react the same way and write the same: a stack. */
function flowSignature(edges: readonly CascadeEdge[]): (flow: CascadeFlow) => string {
  const into = new Map<string, string[]>();
  const out = new Map<string, string[]>();
  for (const edge of edges) {
    push(into, edge.to, edge.from);
    push(out, edge.from, `${edge.to}:${edge.kinds.join("+")}`);
  }
  return (flow) =>
    [
      (into.get(flow.id) ?? []).sort().join(","),
      flow.on,
      flow.refiredBy.join(","),
      flow.truncated,
      (out.get(flow.id) ?? []).sort().join(","),
    ].join("|");
}

function summarise(
  model: GraphModel,
  nodes: readonly CascadeNode[],
  edges: readonly CascadeEdge[],
): CascadeSummary {
  const flows = nodes.filter((item): item is CascadeFlow => item.role === "flow" && !item.skipped);
  const cycles = nodes.filter((item) => item.role === "target" && item.end === "cycle");

  // A write back into the chain starts every trigger there that listens for its verb again; a
  // loop is only endless where one of those has no condition to stop it.
  const restarted = new Set<string>();
  const unguarded = new Set<string>();
  for (const cycle of cycles) {
    const kinds = edges.filter((edge) => edge.to === cycle.id).flatMap((edge) => edge.kinds);
    for (const trigger of model.outgoing.get(cycle.nodeId) ?? []) {
      if (trigger.kind !== "triggers" || !refiresOf(trigger).some((kind) => kinds.includes(kind)))
        continue;
      restarted.add(trigger.to);
      if (!trigger.conditions?.length) unguarded.add(trigger.to);
    }
  }

  return {
    direct: flows.filter((flow) => flow.column === 1).length,
    depth: new Set(flows.map((flow) => flow.column)).size,
    flows: new Set(flows.map((flow) => flow.nodeId)).size,
    cycles: cycles.length,
    restarted: [...restarted],
    unguarded: [...unguarded],
    truncated: flows.some((flow) => flow.truncated),
  };
}

function outside(model: GraphModel, sourceId: string): CascadeOutside {
  const groups = neighbourhood(model, sourceId)?.groups ?? [];
  const ids = (role: Role): string[] =>
    groups.find((group) => group.role === role)?.members.map((member) => member.node.id) ?? [];
  return {
    writers: ids("writers"),
    unclear: ids("unclear"),
    readers: ids("readers"),
    apps: ids("apps"),
  };
}
