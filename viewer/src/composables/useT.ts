import type { MessageParams, Locale } from "@shared/i18n/messages";

import { de as sharedDe } from "@shared/i18n/de";
import { en as sharedEn } from "@shared/i18n/en";
import { format } from "@shared/i18n/messages";

import { de } from "@/i18n/de";
import { en } from "@/i18n/en";

import { useGraph } from "./useGraph";

/**
 * Both languages are bundled: the page is built once and filled with a report in either. The
 * shared catalogue (node types, verbs, counts) is the one the Markdown report uses, so the viewer
 * and the files never word the same thing differently.
 */
const reference = { ...sharedDe, ...de };

export type TranslationKey = keyof typeof reference;

const CATALOGUES: Record<Locale, Record<TranslationKey, string>> = {
  de: reference,
  en: { ...sharedEn, ...en },
};

export type Translate = (key: TranslationKey, params?: MessageParams) => string;

export function translate(locale: Locale, key: TranslationKey, params?: MessageParams): string {
  return format(CATALOGUES[locale][key], params, locale);
}

export function useT(): Translate {
  const { locale } = useGraph();
  return (key, params) => translate(locale, key, params);
}
