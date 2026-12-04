import { push } from "./util";

/**
 * Fewer alike flows than this stay single rows: two side by side read fine. Also where a folded
 * stack in the overview stops paying off once the filter thins it: the folded bar hides its
 * members, worth it only from three.
 */
export const STACK_MIN = 3;

/**
 * Where a stack the filter thinned stops being a group in the cascade. Its group box lists the
 * members as rows (folded, the first few), so two still show in full under the field they
 * differ by; only a single member is no group.
 */
export const STACK_ROWS_MIN = 2;

/**
 * Alike flows shown as one: same source, same targets and verbs, differing only by a trigger
 * condition — "8 Stufen-Flows" instead of eight rows that tell the reader nothing new.
 */
export interface Stack<T> {
  kind: "stack";
  id: string;
  /** In the order the items came in. */
  members: T[];
  /** Conditions every member has. */
  shared: string[];
  /** The one field the members' remaining condition tests ("je eine StatusNumber"), if it is one. */
  field: string | null;
}

export interface Single<T> {
  kind: "single";
  item: T;
}

export type Stacked<T> = Single<T> | Stack<T>;

export interface StackOptions<T> {
  /** Items with the same signature differ at most in their conditions. */
  signature: (item: T) => string;
  conditions: (item: T) => readonly string[];
  /** The stack's id, from its first member. */
  id: (first: T) => string;
}

/** The items in their order, every stack at its first member's place. */
export function collapseStacks<T>(items: readonly T[], options: StackOptions<T>): Stacked<T>[] {
  const groups = new Map<string, T[]>();
  for (const item of items) push(groups, options.signature(item), item);

  const result: Stacked<T>[] = [];
  const placed = new Set<string>();
  for (const item of items) {
    const key = options.signature(item);
    const members = groups.get(key) ?? [item];
    if (members.length < STACK_MIN) {
      result.push({ kind: "single", item });
      continue;
    }
    if (placed.has(key)) continue;
    placed.add(key);
    const conditions = stackConditions(members.map(options.conditions));
    result.push({ kind: "stack", id: options.id(item), members, ...conditions });
  }
  return result;
}

/** What the members' conditions have in common, and the one field the rest of them tests. */
function stackConditions(
  lists: readonly (readonly string[])[],
): Pick<Stack<unknown>, "shared" | "field"> {
  const [first = [], ...rest] = lists;
  const shared = first.filter((condition) => rest.every((list) => list.includes(condition)));
  const fields = new Set(
    lists.map((list) => {
      const [own, ...more] = list.filter((condition) => !shared.includes(condition));
      return own !== undefined && more.length === 0 ? leftOperand(own) : null;
    }),
  );
  const [field = null] = fields;
  return { shared, field: fields.size === 1 ? field : null };
}

/** `StatusNumber == 10` → `StatusNumber`. Conditions arrive already simplified by the report. */
function leftOperand(condition: string): string | null {
  return /^\s*([\w.]+)\s*(?:==|!=|<=|>=|<|>)/.exec(condition)?.[1] ?? null;
}
