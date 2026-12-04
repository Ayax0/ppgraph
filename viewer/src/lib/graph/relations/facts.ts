import type { GraphEdge, EdgeKind } from "@shared/types";

import { WRITE_KINDS } from "@/lib/meta";

import type { GraphModel } from "../model";

/** The numbers a node is summed up by in a tooltip, a search result or the inspector header. */
export interface NodeFacts {
  /** Every edge but `contains` ("Beziehungen"; the count next to a hub). */
  relations: number;
  /** A list or table: the flows it starts ("triggert 11 Flows"). */
  triggers: number;
  /** A list or table: the flows writing into it, started ones included ("12 schreiben hinein"). */
  writers: number;
  /** An app: the lists and tables it binds ("3 Datenquellen"). */
  binds: number;
  /** An app or a flow: the flows it calls. */
  calls: number;
  /** A flow: the list or table whose trigger starts it. */
  source: string | null;
  /** A flow: the apps and flows that call it. */
  callers: number;
}

export function nodeFacts(model: GraphModel, id: string): NodeFacts {
  const outgoing = model.outgoing.get(id) ?? [];
  const incoming = model.incoming.get(id) ?? [];
  return {
    relations: [...outgoing, ...incoming].filter((edge) => edge.kind !== "contains").length,
    triggers: distinct(outgoing, ["triggers"], "to"),
    writers: distinct(incoming, WRITE_KINDS, "from"),
    binds: distinct(outgoing, ["uses"], "to"),
    calls: distinct(outgoing, ["calls"], "to"),
    source: incoming.find((edge) => edge.kind === "triggers")?.from ?? null,
    callers: distinct(incoming, ["calls"], "from"),
  };
}

function distinct(
  edges: readonly GraphEdge[],
  kinds: readonly EdgeKind[],
  end: "from" | "to",
): number {
  return new Set(edges.filter((edge) => kinds.includes(edge.kind)).map((edge) => edge[end])).size;
}
