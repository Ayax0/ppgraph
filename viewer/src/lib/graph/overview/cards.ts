import type { SolutionSummary, GraphModel } from "../model";
import type { Instances, Instance } from "./instances";
import type { Stacked } from "../stacks";

import { collapseStacks } from "../stacks";
import { instanceId } from "./instances";
import { collator, push } from "../util";

/** A solution's card on the overview: what it draws, row by row. */
export interface SolutionCard {
  solution: SolutionSummary;
  /** By label. */
  apps: Instance[];
  /** Grouped by the list that starts them (busiest first), alike flows collapsed into stacks. */
  flows: Stacked<Instance>[];
  sections: CardSection[];
}

/** A site's lists, the Dataverse tables, or lists whose site is not known. */
export type SectionKind = "dataverse" | "unsited" | "site";

export interface CardSection {
  /** The site's instance id, or the solution and the kind. */
  id: string;
  kind: SectionKind;
  site: Instance | null;
  /** Lists, or tables in the Dataverse section; by label. */
  items: Instance[];
}

const SECTION_ORDER: readonly SectionKind[] = ["site", "unsited", "dataverse"];

/** One card per solution, in `model.solutions` order. */
export function buildCards(model: GraphModel, instances: Instances): SolutionCard[] {
  const compare = collator(model.graph.locale).compare;
  const members = new Map<string, Instance[]>();
  for (const instance of instances.all) push(members, instance.solution, instance);

  return model.solutions.map((solution) => {
    const drawn = (members.get(solution.id) ?? []).sort((a, b) =>
      compare(a.node.label, b.node.label),
    );
    return {
      solution,
      apps: drawn.filter((instance) => instance.node.type === "app"),
      flows: collapseStacks(
        orderFlows(
          model,
          drawn.filter((instance) => instance.node.type === "flow"),
        ),
        {
          signature: flowSignature(model),
          conditions: (instance) => instance.node.trigger?.conditions ?? [],
          id: (first) => `${first.id}|stack`,
        },
      ),
      sections: sections(model, instances, drawn),
    };
  });
}

/**
 * Flows started by the same list sit together, the list starting the most first; flows nothing
 * starts (schedules, manual, app calls) last. Keeps a card's trigger edges short and untangled.
 */
function orderFlows(model: GraphModel, flows: readonly Instance[]): Instance[] {
  const compare = collator(model.graph.locale).compare;
  const sourceOf = (flow: Instance): string | null =>
    model.incoming.get(flow.node.id)?.find((edge) => edge.kind === "triggers")?.from ?? null;
  const started = new Map<string, number>();
  for (const flow of flows) {
    const source = sourceOf(flow);
    if (source) started.set(source, (started.get(source) ?? 0) + 1);
  }
  const label = (id: string | null): string => (id ? (model.nodes.get(id)?.label ?? id) : "");

  return [...flows].sort((a, b) => {
    const x = sourceOf(a);
    const y = sourceOf(b);
    return (
      Number(x === null) - Number(y === null) ||
      (started.get(y ?? "") ?? 0) - (started.get(x ?? "") ?? 0) ||
      compare(label(x), label(y)) ||
      (x ?? "").localeCompare(y ?? "") ||
      compare(a.node.label, b.node.label)
    );
  });
}

/** Flows with the same edges, the same trigger and the same state differ only by condition. */
function flowSignature(model: GraphModel): (flow: Instance) => string {
  return ({ node, dormant }) =>
    [
      node.trigger?.kind,
      node.trigger?.on,
      dormant,
      ...(model.incoming.get(node.id) ?? []).map((edge) => `${edge.kind}<${edge.from}`).sort(),
      ...(model.outgoing.get(node.id) ?? []).map((edge) => `${edge.kind}>${edge.to}`).sort(),
    ].join("|");
}

/**
 * Lists by site, tables in one Dataverse section last. The fullest sites first; among equals the
 * ones holding lists of this solution's own before those holding only shared ones.
 */
function sections(
  model: GraphModel,
  instances: Instances,
  drawn: readonly Instance[],
): CardSection[] {
  const found = new Map<string, CardSection>();
  for (const instance of drawn) {
    const section = sectionOf(instances, instance);
    if (!section) continue;
    const known = found.get(section.id);
    if (known) known.items.push(instance);
    else found.set(section.id, { ...section, items: [instance] });
  }

  const compare = collator(model.graph.locale).compare;
  const sharedOnly = (section: CardSection): boolean =>
    section.items.every((item) => item.copies > 1);
  return [...found.values()].sort(
    (a, b) =>
      SECTION_ORDER.indexOf(a.kind) - SECTION_ORDER.indexOf(b.kind) ||
      b.items.length - a.items.length ||
      Number(sharedOnly(a)) - Number(sharedOnly(b)) ||
      compare(a.site?.node.label ?? "", b.site?.node.label ?? "") ||
      a.id.localeCompare(b.id),
  );
}

function sectionOf(instances: Instances, instance: Instance): Omit<CardSection, "items"> | null {
  const { node, solution } = instance;
  if (node.type === "table") return { id: `${solution}|dataverse`, kind: "dataverse", site: null };
  if (node.type !== "list") return null;

  const site = node.siteId ? instances.byId.get(instanceId(node.siteId, solution)) : undefined;
  if (site) return { id: site.id, kind: "site", site };
  return { id: `${solution}|unsited`, kind: "unsited", site: null };
}
