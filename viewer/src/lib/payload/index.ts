import type { Branding, Graph } from "@shared/types";

import { isLocale } from "@shared/i18n";

/**
 * Everything the report hands the viewer. `renderHtml` writes it into the page as JSON, in place of
 * the `<!--ppgraph:payload-->` marker in index.html; the dev server does the same with the sample
 * report.
 */
export interface Payload {
  graph: Graph;
  brand: Branding;
}

const PAYLOAD_ELEMENT_ID = "ppgraph-payload";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

function isGraph(value: unknown): value is Graph {
  if (!isRecord(value)) return false;
  return (
    typeof value.schemaVersion === "number" &&
    typeof value.locale === "string" &&
    isLocale(value.locale) &&
    Array.isArray(value.nodes) &&
    Array.isArray(value.edges)
  );
}

/**
 * The boundary: the payload is checked once here and trusted everywhere after. Only the shape the
 * app cannot start without is checked — the generator and the viewer ship in one file, so a deeper
 * schema would guard against a mismatch that cannot happen.
 */
export function isPayload(value: unknown): value is Payload {
  return isRecord(value) && isGraph(value.graph) && isRecord(value.brand);
}

export function readPayload(doc: Document = document): Payload {
  const text = doc.getElementById(PAYLOAD_ELEMENT_ID)?.textContent;
  if (!text) throw new Error(`The page carries no #${PAYLOAD_ELEMENT_ID} element.`);

  const value: unknown = JSON.parse(text);
  if (!isPayload(value)) throw new Error(`#${PAYLOAD_ELEMENT_ID} does not hold a ppgraph report.`);
  return value;
}
