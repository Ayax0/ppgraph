import type { inspector as reference } from "../de/inspector";

export const inspector: Record<keyof typeof reference, string> = {
  inspectorClose: "Close details",
  inspectorNotFound: "This object is not in the report.",
  inspectorRelations: "Relations",
  inspectorState: "State",
  inspectorTrigger: "Trigger",

  inspectorIsolate: "Show isolated",
  inspectorShowTable: "Show as table",
  inspectorOpenSite: "Open site",
  inspectorOpenList: "Open list",
  inspectorOpenPortal: "Open in portal",
  inspectorCopyPath: "Copy path",
  inspectorCopyWorkflowId: "Copy workflow ID",
  inspectorCopyFlowId: "Copy flow ID",
  inspectorCopied: "Copied",

  inspectorQuestionWrite: "What happens when I write here?",
  inspectorQuestionRename: "What breaks if I rename this?",
  inspectorQuestionWhyRuns: "Why does this flow run?",
  inspectorQuestionImpact: "What happens on «{verb}»?",

  inspectorFactTriggers: "triggers **{count} flow**|triggers **{count} flows**",
  inspectorFactWriters: "**{count}** writes into it|**{count}** write into it",
  inspectorFactBinds: "binds **{count} data source**|binds **{count} data sources**",
  inspectorFactCalls: "calls **{count} flow**|calls **{count} flows**",
  inspectorFactLists: "contains **{count} list**|contains **{count} lists**",
  inspectorFactNone: "No relations in the report.",

  inspectorFiresOn: "Fires on",
  inspectorCallersNone: "None – starts only through its trigger.",
  inspectorCallersMissing: "None found – nothing starts this flow.",

  inspectorImpactSummary:
    "**{count} cloud flow** starts directly, the chain reaches **{depth}** deep ({flows}).|**{count} cloud flows** start directly, the chain reaches **{depth}** deep ({flows}).",
  inspectorImpactNone: "«{verb}» starts no cloud flow here.",
  inspectorImpactSafe: "The chain never restarts itself – **no endless loop**.",
  inspectorImpactGuarded:
    "The restarted flow has a trigger condition – **no endless loop**, although the chain writes back.|All {count} restarted flows have a trigger condition – **no endless loop**, although the chain writes back.",
  inspectorImpactUnguarded:
    "**{count} restarted flow** has no trigger condition – **possible endless loop**.|**{count} restarted flows** have no trigger condition – **possible endless loop**.",
  inspectorImpactTruncated: "The chain goes on further than the report follows it.",
  inspectorStage: "Stage {stage}",
  inspectorStages: "{count} stage|{count} stages",
  inspectorFlows: "{count} flow|{count} flows",
  inspectorApps: "{count} app|{count} apps",
  inspectorPath: "Selected path",
  inspectorSteps: "{count} step|{count} steps",
  inspectorPathHint: "Pick an item of the cascade to see how the chain gets there.",
  inspectorPathCreate: "is created",
  inspectorPathUpdate: "is modified",
  inspectorPathDelete: "is deleted",
  inspectorEndNotRefired: "triggers do not listen for this write",

  inspectorRefersFlows:
    "**{count} cloud flow** in **{solutions}** refers to {target}.|**{count} cloud flows** in **{solutions}** refer to {target}.",
  inspectorRefersApps:
    "**{count} canvas app** in **{solutions}** refers to {target}.|**{count} canvas apps** in **{solutions}** refer to {target}.",
  inspectorRefersBoth: "**{flows}** and **{apps}** in **{solutions}** refer to {target}.",
  inspectorTargetList: "this list",
  inspectorTargetTable: "this table",
  inspectorTargetFlow: "this flow",
  inspectorTargetApp: "this app",
  inspectorTargetSite: "this site",
  inspectorRefersNone: "Nothing in the report refers to this – a new name breaks nothing.",
  inspectorRenameNote: "Whether a flow addresses it by name or by GUID is not in the report.",
  inspectorRoleTriggered: "Started",
  inspectorRoleWriters: "Write into it",
  inspectorRoleUnclear: "Unclear access",
  inspectorRoleReaders: "Read",
  inspectorRoleApps: "Bound by",
  inspectorRoleCallers: "Called by",

  inspectorTriggersFlows: "triggers {count} flow|triggers {count} flows",
  inspectorImpactFrom: "Impact analysis from {name}",

  inspectorEnvironment: "Environment",
  inspectorEnvHide: "Hide card",
  inspectorEnvSolutions: "Solutions",
  inspectorEnvDisabled: "{count} disabled",
  inspectorEnvAllFindings: "View all",
  inspectorEnvNoFindings: "No findings",
  inspectorEnvQuestions: "Questions for this environment",
  inspectorEnvPickData: "Pick a list or table",
  inspectorEnvPickAny: "Pick a list, flow or app",
  inspectorEnvPickFlow: "Pick a cloud flow",
};
