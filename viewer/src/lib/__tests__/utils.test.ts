import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

import { cn } from "../utils";

/** The font-size steps tokens.css declares (`--text-body: …`), without their line heights. */
const steps = [
  ...readFileSync(new URL("../../styles/tokens.css", import.meta.url), "utf8").matchAll(
    /--text-([\w-]+):/g,
  ),
]
  .map((match) => match[1])
  .filter((name) => name !== undefined && !name.includes("--"));

// cn is told the step names by hand; a step it does not know is merged as a colour and silently
// drops a size or a colour.
describe("cn and the type scale", () => {
  it("finds the steps in tokens.css", () => {
    expect(steps.length).toBeGreaterThan(0);
  });

  it.each(steps)("treats text-%s as a font size", (step) => {
    expect(cn("text-sm", `text-${step}`)).toBe(`text-${step}`);
    expect(cn(`text-${step}`, "text-muted-foreground")).toBe(`text-${step} text-muted-foreground`);
  });
});
