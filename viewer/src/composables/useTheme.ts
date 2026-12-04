import type { BasicColorSchema } from "@vueuse/core";

import { createSharedComposable, useColorMode } from "@vueuse/core";

/** What the reader can pick: light, dark, or whatever the system says (`auto`). */
export type ThemePreference = BasicColorSchema;

export const THEME_PREFERENCES: readonly ThemePreference[] = ["light", "dark", "auto"];

/**
 * Light, dark or the system's choice; shadcn reads the `dark` class on <html>. Shared, so the
 * toggle and App.vue drive one instance instead of two that sync through storage events.
 *
 * `store` is the reader's preference (`auto` included), `state` the theme actually shown.
 */
export const useTheme = createSharedComposable(() =>
  useColorMode({ storageKey: "ppgraph-color-mode" }),
);
