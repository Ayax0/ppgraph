import { isPlural } from "@shared/i18n/messages";
import { describe, expect, it } from "vitest";

import { de } from "../de";
import { en } from "../en";

describe("viewer catalogue", () => {
  // The shared format() splits "one|other" only when the value also holds {count}; without it both
  // forms are printed side by side. The viewer's wording has no literal pipes, so a pipe always
  // means a plural.
  it.each([
    ["de", de],
    ["en", en],
  ])("words every plural with {count} (%s)", (_, catalogue) => {
    const broken = Object.entries(catalogue)
      .filter(([, value]) => value.includes("|") && !value.includes("{count}"))
      .map(([key]) => key);
    expect(broken).toEqual([]);
  });

  // TypeScript checks that both have the same keys, not that a translation kept its {placeholders}
  // or its plural: a dropped {count} prints "1 Flows" in one language only. Only one direction is
  // checked for plurals: English needs one where German does not ("1 Filter", "2 Filter").
  it("keeps the placeholders and the plurals of the German wording in English", () => {
    const english = new Map(Object.entries(en));
    const placeholders = (value: string) => [...new Set(value.match(/\{\w+\}/g))].sort().join(" ");
    const drifted = Object.entries(de)
      .filter(([key, value]) => {
        const other = english.get(key) ?? "";
        if (placeholders(value) !== placeholders(other)) return true;
        return isPlural(value) && !isPlural(other);
      })
      .map(([key]) => key);
    expect(drifted).toEqual([]);
  });

  it("has no empty English value", () => {
    const empty = Object.entries(en)
      .filter(([, value]) => !value.trim())
      .map(([key]) => key);
    expect(empty).toEqual([]);
  });
});
