import type { Locale } from "@shared/i18n/messages";

/** A moment on the reader's clock, worded in the report's language: "21.08.2026, 08:41". */
export function formatDateTime(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(iso),
  );
}
