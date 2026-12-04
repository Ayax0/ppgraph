import type { Plugin } from "vite";

import { viteSingleFile } from "vite-plugin-singlefile";
import vueDevTools from "vite-plugin-vue-devtools";
import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import fs from "node:fs";

/** Where renderHtml puts the report; the same marker the dev server fills below. */
const PAYLOAD_MARKER = "<!--ppgraph:payload-->";

const SAMPLE_GRAPH = new URL("../examples/sample-report/graph.json", import.meta.url);

/**
 * `vite dev` fills the payload marker with the sample report, exactly as renderHtml does for a real
 * one — so the app reads its data the same way in both.
 *
 * The sample is worded in English. The chrome follows PPGRAPH_LOCALE (default `de`), so the German
 * UI can be developed against it; PPGRAPH_BRAND=1 adds a sample branding; PPGRAPH_SCOPE (solution
 * names, comma-separated) makes it a report built with `--solution`.
 */
function samplePayload(): Plugin {
  return {
    name: "ppgraph:sample-payload",
    apply: "serve",
    transformIndexHtml(html) {
      const graph: unknown = JSON.parse(fs.readFileSync(SAMPLE_GRAPH, "utf8"));
      if (typeof graph !== "object" || graph === null)
        throw new Error("Sample graph is not an object.");

      const locale = process.env.PPGRAPH_LOCALE === "en" ? "en" : "de";
      const brand = process.env.PPGRAPH_BRAND
        ? { title: "Contoso AG", color: "#0a5c9e", onColor: "#ffffff" }
        : {};
      const scope = process.env.PPGRAPH_SCOPE?.split(",") ?? null;
      // Escaped and inserted as renderHtml does it (src/render/html.ts).
      const payload = { graph: { ...graph, locale, ...(scope && { scope }) }, brand };
      const json = JSON.stringify(payload).replace(/</g, "\\u003c");
      return html.replace(
        PAYLOAD_MARKER,
        () => `<script id="ppgraph-payload" type="application/json">${json}</script>`,
      );
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss(), vueDevTools(), samplePayload(), viteSingleFile()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // The CLI's own modules the viewer shares: types and wording. Only Node-free ones.
      "@shared": fileURLToPath(new URL("../src", import.meta.url)),
    },
  },
  build: {
    outDir: fileURLToPath(new URL("../dist/viewer", import.meta.url)),
    // Outside the Vite root, so Vite would not empty it unasked; the folder holds only this page.
    emptyOutDir: true,
  },
});
