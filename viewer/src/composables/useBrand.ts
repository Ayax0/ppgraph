import { useGraph } from "./useGraph";

/**
 * Puts the report's brand colour on the `--brand` / `--brand-foreground` tokens of the root
 * element. Called once by App.vue. Nothing else changes: the brand only reaches chrome that reads
 * those tokens (the band, the mark), never a node or an edge — see `Branding` in src/types.ts.
 */
export function useBrand(): void {
  const { brand } = useGraph();
  const root = document.documentElement.style;
  if (brand.color) root.setProperty("--brand", brand.color);
  if (brand.onColor) root.setProperty("--brand-foreground", brand.onColor);
}
