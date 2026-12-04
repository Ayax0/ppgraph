import type { FunctionalComponent, Component } from "vue";
import type { MessageKey } from "@shared/i18n/messages";
import type { NodeType } from "@shared/types";

import { h } from "vue";

import type { inspector } from "@/i18n/de/inspector";

import powerAutomate from "@/assets/brand/power-automate.svg";
import sharepoint from "@/assets/brand/sharepoint.svg";
import powerApps from "@/assets/brand/power-apps.svg";
import dataverse from "@/assets/brand/dataverse.svg";

/** The technology a node belongs to. Drives every colour a node gets; see tokens.css. */
export type Tone = "sharepoint" | "dataverse" | "flow" | "app";

/**
 * A Microsoft product icon, drawn from its official file as it is: the terms allow them in diagrams
 * and documentation, but never cropped, distorted or recoloured (see assets/brand/README.md). The
 * outer <svg> takes the sizing classes every icon gets; <image> keeps each file's gradient ids to
 * itself, which the files share and would mix up inline.
 */
function productIcon(src: string): FunctionalComponent {
  // Decorative: TypeIcon or the text beside it names the type. A functional component without
  // props passes only class, style and listeners through, so this cannot come from the caller.
  return () =>
    h(
      "svg",
      { viewBox: "0 0 1 1", "aria-hidden": "true" },
      h("image", { href: src, width: 1, height: 1 }),
    );
}

const PRODUCT_ICONS: Record<Tone, Component> = {
  sharepoint: productIcon(sharepoint),
  dataverse: productIcon(dataverse),
  flow: productIcon(powerAutomate),
  app: productIcon(powerApps),
};

export interface NodeMeta {
  /** The product's official icon, in its own colours. */
  icon: Component;
  tone: Tone;
  /** Singular noun, from the shared catalogue ("SharePoint list"). */
  labelKey: MessageKey;
  /** Plural noun ("SharePoint-Listen"): counts, filters. */
  pluralKey: MessageKey;
  /** A number of them ("3 Cloud Flows"), singular or plural by `{count}`. */
  countKey: MessageKey;
  /** The node as what a sentence points at ("verweisen auf diese Liste", "diesen Flow"). */
  targetKey: keyof typeof inspector;
}

export const NODE_META: Record<NodeType, NodeMeta> = {
  site: {
    icon: PRODUCT_ICONS.sharepoint,
    tone: "sharepoint",
    labelKey: "typeSite",
    pluralKey: "uiFilterSites",
    countKey: "countSites",
    targetKey: "inspectorTargetSite",
  },
  list: {
    icon: PRODUCT_ICONS.sharepoint,
    tone: "sharepoint",
    labelKey: "typeList",
    pluralKey: "uiFilterLists",
    countKey: "countLists",
    targetKey: "inspectorTargetList",
  },
  table: {
    icon: PRODUCT_ICONS.dataverse,
    tone: "dataverse",
    labelKey: "typeTable",
    pluralKey: "uiFilterTables",
    countKey: "countTables",
    targetKey: "inspectorTargetTable",
  },
  flow: {
    icon: PRODUCT_ICONS.flow,
    tone: "flow",
    labelKey: "typeFlow",
    pluralKey: "uiFilterFlows",
    countKey: "countFlows",
    targetKey: "inspectorTargetFlow",
  },
  app: {
    icon: PRODUCT_ICONS.app,
    tone: "app",
    labelKey: "typeApp",
    pluralKey: "uiFilterApps",
    countKey: "countApps",
    targetKey: "inspectorTargetApp",
  },
};

/** The types drawn as items, in display order (filters, legend). A site is the frame its lists sit in. */
export const ITEM_TYPES: readonly NodeType[] = ["list", "table", "flow", "app"];

/** Display order wherever every node type is listed: counts. */
export const NODE_TYPES: readonly NodeType[] = [...ITEM_TYPES, "site"];
