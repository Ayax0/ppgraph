import type { findings as reference } from "../de/findings";

export const findings: Record<keyof typeof reference, string> = {
  findingsUnguardedSelfTrigger: "Self-trigger without a condition",
  findingsUnguardedSelfTriggerText:
    "This cloud flow writes into its own trigger source with an action, and its trigger listens for exactly that kind of write. Without a trigger condition it fires endlessly, unless something else stops it.",
  findingsUnguardedSelfTriggerRemedy:
    "A trigger condition that excludes the flow's own write – for example on a field only this flow sets.",

  findingsUnresolvedList: "List does not exist on the site",
  findingsUnresolvedListText:
    "The reference points at GUID {listId}, and the site has no list with it – deleted or recreated. Everything reaching for it comes up empty.",
  findingsUnresolvedListRemedy:
    "Reconnect the list: in the environment variable if one sets it, otherwise in every app and cloud flow that uses it.",
  findingsUnresolvedViaVar: "through environment variable {envVar}",
  findingsUnresolvedLiteral: "written in literally, no environment variable",

  findingsDeadTrigger: "Nothing starts this flow",
  findingsDeadTriggerNote: "PowerApps trigger without an app",
  findingsDeadTriggerText:
    "The trigger expects a call from a canvas app, but neither an app nor another cloud flow refers to it. Usually the flow was renamed after it was added to the app, which still holds the old name.",
  findingsDeadTriggerRemedy:
    "Add the cloud flow to the canvas app again. This can only be fixed in the app itself.",

  findingsSharedSource: "In several solutions",
  findingsSharedSourceText:
    "Several solutions use the same object – not copies. A write reaches across the solution boundary, and export and import break the dependencies here.",
  findingsSharedSourceRemedy:
    "Decide which solution owns the list or table, and carry it as a dependency when exporting the others.",

  findingsDisabledFlow: "Disabled flow",
  findingsDisabledFlowText:
    "This cloud flow is switched off: its trigger does not fire and its writes do not happen. The cascades still count it – it is quickly switched on again.",
  findingsDisabledFlowRemedy:
    "Delete it if it is no longer needed; otherwise check what it starts before switching it on.",

  findingsGuardedSelfTrigger: "Self-trigger with a condition",
  findingsGuardedSelfTriggerText:
    "This cloud flow writes into its own trigger source, and its trigger listens for that kind of write. A trigger condition limits it.",
  findingsGuardedSelfTriggerRemedy:
    "Check that the trigger condition reliably excludes the flow's own write – otherwise it fires again.",
  findingsGuardedSelfTriggerGroup:
    "{count} cloud flow writes into its trigger source, limited by a condition.|{count} cloud flows write into their trigger source, all limited by a condition.",

  findingsQuietSources:
    "For information: {count} list or table without a trigger|For information: {count} lists & tables without a trigger",

  findingsDescription:
    "What is already broken in this environment or about to break – by severity.",
  findingsList: "Findings list",
  findingsDetail: "Finding",
  findingsNone: "No findings",
  findingsNoneText:
    "Nothing stands out: no self-trigger, no dangling reference, no switched-off flow.",
  findingsPick: "Choose a finding",
  findingsPickText: "Choose a finding on the left – with explanation, diagram and remedy.",
  findingsWritesBack: "writes back into",
  findingsReading: "Reading",
  findingsSourcesRead: "{ok}/{count} sources read",
  findingsSourceFailed: "not read",

  findingsFactTrigger: "Trigger",
  findingsFactCondition: "Trigger condition",
  findingsFactNone: "none",
  findingsFactRefires: "Fires again on",
  findingsFactWrite: "Write",
  findingsFactWriteValue: "{verb} {target}",
  findingsFactAction: "Action",
  findingsFactState: "State",
  findingsFactLinks: "{count} relation|{count} relations",
  findingsRemedy: "Remedy",
  findingsShowInDiagram: "Show in diagram",
  findingsAskImpact: "What happens when I write to {name}?",
  findingsDiagram: "Diagram: {nodes}",
  findingsNoCondition: "no condition",
};
