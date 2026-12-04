import { configDefaults, defineConfig, mergeConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

import viteConfig from "./vite.config.ts";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      // The tests cover pure logic (lib/, composables/diagram, the catalogues); none needs a DOM.
      environment: "node",
      exclude: [...configDefaults.exclude, "e2e/**"],
      root: fileURLToPath(new URL("./", import.meta.url)),
    },
  }),
);
