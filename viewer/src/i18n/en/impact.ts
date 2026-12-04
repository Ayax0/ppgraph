import type { impact as reference } from "../de/impact";

export const impact: Record<keyof typeof reference, string> = {
  impactQuestionBefore: "What happens on",
  impactQuestionAfter: "in **{name}**?",
  impactVerbs: "Kind of write",
  impactLens: "View",
  impactLensCascade: "Cascade",
  impactLensNeighbourhood: "Neighbourhood",
  impactExitFocus: "End focus",

  impactColumnCreated: "Created",
  impactColumnUpdated: "Changed",
  impactColumnDeleted: "Deleted",
  impactColumnStage: "Stage {stage} · {count} flow|Stage {stage} · {count} flows",
  impactColumnTargets: "write into",
  impactColumnMore: "Stage {stage}",
  impactColumnPan: "{label} – pan right",

  impactOnlyOn: "only on {verbs}",
  impactStartsOnlyOn: "starts only on «{verbs}»",
  impactEndNotRefired: "triggers do not listen",

  impactOutside: "Outside the cascade:",
  impactOutsideWriters: "{count} write without a trigger|{count} writes without a trigger",
  impactOutsideUnclear: "{count} unclear access|{count} unclear accesses",
  impactOutsideReaders: "{count} read|{count} reads",
  impactOutsideNone: "nothing.",
  impactShowNeighbourhood: "Show neighbourhood",

  impactFocusQuestion: "What depends on **{name}**?",
  impactFocusDirect: "direct neighbours only",
  impactInSolutions: "in {count} solution|in {count} solutions",
  impactWritesBack: "{verb} back",

  impactRoleTriggered: "Started",
  impactRoleStartedBy: "Started by",
  impactRoleWriters: "Write into it",
  impactRoleUnclear: "Unclear access",
  impactRoleReaders: "Read it",
  impactRoleCallers: "Called by",
  impactRoleWrites: "Writes into",
  impactRoleReads: "Reads",
  impactRoleCalls: "Calls",
  impactRoleBinds: "Binds",
  impactRoleLists: "Lists",
  impactRoleApps: "Bound by",
  impactRoleSite: "Site",
};
