import { defineConfigWithVueTs, vueTsConfigs } from "@vue/eslint-config-typescript";
import skipFormatting from "eslint-config-prettier/flat";
import perfectionist from "eslint-plugin-perfectionist";
import pluginVitest from "@vitest/eslint-plugin";
import { globalIgnores } from "eslint/config";
import pluginVue from "eslint-plugin-vue";
import js from "@eslint/js";

export default defineConfigWithVueTs(
  {
    name: "app/files-to-lint",
    files: ["**/*.{vue,ts,mts,tsx}"],
  },

  globalIgnores(["**/dist/**", "**/coverage/**"]),

  // The core correctness rules; typescript-eslint switches off those the compiler already covers.
  js.configs.recommended,
  ...pluginVue.configs["flat/recommended"],
  vueTsConfigs.strict,

  {
    name: "app/strict",
    rules: {
      // Narrow instead of asserting; `as const` stays allowed.
      "@typescript-eslint/consistent-type-assertions": ["error", { assertionStyle: "never" }],
      "@typescript-eslint/no-non-null-assertion": "error",
      // Props are typed with defineProps<…>(): an optional prop is `undefined` by design.
      "vue/require-default-prop": "off",
    },
  },

  {
    name: "app/cn",
    // shadcn-vue writes `import { cn } from "cn"`; only the instance in lib/utils knows the type
    // scale, so a merge elsewhere would drop a `text-body` next to a text colour.
    rules: {
      "no-restricted-imports": [
        "error",
        { paths: [{ name: "cn", message: 'Import cn from "@/lib/utils".' }] },
      ],
    },
  },

  {
    name: "app/shadcn-ui",
    // Written by the shadcn-vue CLI and kept as it writes them (but for the `cn` import), so
    // `shadcn-vue add` updates diff cleanly: single-word names (Table, Tooltip) and the assertions
    // in its sidebar and command.
    files: ["src/components/ui/**"],
    rules: {
      "@typescript-eslint/consistent-type-assertions": "off",
      "@typescript-eslint/no-non-null-assertion": "off",
      "vue/multi-word-component-names": "off",
    },
  },

  perfectionist.configs["recommended-line-length"],
  {
    name: "app/perfectionist-meaningful-order",
    // Their order carries meaning (reading order, related fields together), so it is kept by hand.
    rules: {
      "perfectionist/sort-classes": "off",
      "perfectionist/sort-enums": "off",
      "perfectionist/sort-interfaces": "off",
      "perfectionist/sort-modules": "off",
      "perfectionist/sort-object-types": "off",
      "perfectionist/sort-objects": "off",
      "perfectionist/sort-switch-case": "off",
    },
  },

  {
    ...pluginVitest.configs.recommended,
    files: ["src/**/__tests__/*"],
  },
  {
    name: "app/vitest",
    files: ["src/**/__tests__/*"],
    // Vitest's expect takes a failure message as its second argument; the rule's default is Jest's.
    rules: { "vitest/valid-expect": ["error", { maxArgs: 2 }] },
  },

  skipFormatting,
);
