import { describe, expect, it } from "vitest";

import { DETAIL_FROM, FAR_BELOW } from "@/composables/useSemanticZoom";

import { revealViewport, swapViewport, overviewFit, readableFit, mapPoint } from "../camera";

const screen = { width: 1000, height: 800 };
const insets = { top: 0, right: 0, bottom: 0, left: 0 };

describe("revealViewport", () => {
  const viewport = { x: 0, y: 0, zoom: 2 };
  const beside = { top: 16, right: 16, bottom: 16, left: 336 };

  it("leaves a rect alone that is fully in the free part of the screen", () => {
    expect(
      revealViewport(viewport, screen, beside, { x: 200, y: 100, width: 50, height: 20 }),
    ).toBeNull();
  });

  it("brings a rect out from under a panel into the middle of the free part, at the same zoom", () => {
    const hidden = { x: 50, y: 100, width: 50, height: 20 };
    expect(revealViewport(viewport, screen, beside, hidden)).toEqual({
      x: 336 + (1000 - 336 - 16) / 2 - 75 * 2,
      y: 400 - 110 * 2,
      zoom: 2,
    });
  });
});

describe("mapPoint", () => {
  const from = new Map([
    ["b", { x: 200, y: 0, width: 100, height: 100 }],
    ["a", { x: 0, y: 0, width: 100, height: 100 }],
  ]);
  const to = new Map([
    ["a", { x: 1000, y: 1000, width: 10, height: 10 }],
    ["b", { x: 2000, y: 1000, width: 10, height: 10 }],
  ]);

  it("carries a point to the same spot of the same frame", () => {
    expect(mapPoint(from, to, { x: 250, y: 25 })).toEqual({ x: 2005, y: 1002.5 });
  });

  it("takes the nearest frame for a point between frames, clamped to its edge", () => {
    expect(mapPoint(from, to, { x: 120, y: 50 })).toEqual({ x: 1010, y: 1005 });
  });

  it("finds nothing when no frame is in both layouts", () => {
    expect(mapPoint(from, new Map(), { x: 50, y: 50 })).toBeNull();
  });
});

describe("swapViewport", () => {
  const cards = new Map([["a", { x: 0, y: 0, width: 4000, height: 4000 }]]);
  const tiles = new Map([["a", { x: 0, y: 0, width: 300, height: 264 }]]);

  it("centres the new layout when it fits on screen", () => {
    const viewport = swapViewport(
      { x: -500, y: -500, zoom: 0.3 },
      screen,
      { x: 0, y: 0 },
      cards,
      tiles,
    );
    expect(viewport).toEqual({ x: 500 - 150 * 0.3, y: 400 - 132 * 0.3, zoom: 0.3 });
  });

  it("keeps what was under the pointer when the new layout is larger than the screen", () => {
    // The pointer is over the tile's middle; the card's middle comes to lie under it.
    const pointer = { x: 175, y: 166 };
    const viewport = swapViewport({ x: 100, y: 100, zoom: 0.5 }, screen, pointer, tiles, cards);
    expect(viewport).toEqual({ x: 175 - 2000 * 0.5, y: 166 - 2000 * 0.5, zoom: 0.5 });
  });
});

describe("overviewFit", () => {
  const tiles = { x: 0, y: 0, width: 600, height: 400 };

  it("fits cards that are readable whole", () => {
    const cards = { x: 0, y: 0, width: 2000, height: 1000 };
    expect(overviewFit(cards, tiles, screen, insets)).toEqual({
      viewport: { x: 0, y: 150, zoom: 0.5 },
      level: "compact",
    });
  });

  it("opens at the compact level from the top left when fitting falls just short of it", () => {
    const cards = { x: 0, y: 0, width: 3000, height: 1000 };
    const fit = overviewFit(cards, tiles, screen, { ...insets, left: 50, top: 10 });

    expect(fit.level).toBe("compact");
    expect(fit.viewport).toEqual({ x: 50, y: 10, zoom: FAR_BELOW });
  });

  it("shows the tiles, below the far threshold, when the cards are far too large", () => {
    const cards = { x: 0, y: 0, width: 20_000, height: 10_000 };
    const fit = overviewFit(cards, tiles, screen, insets);

    expect(fit.level).toBe("far");
    expect(fit.viewport.zoom).toBeLessThan(FAR_BELOW);
  });
});

describe("readableFit", () => {
  it("fits a small diagram, but not beyond 100 %", () => {
    const viewport = readableFit({ x: 0, y: 0, width: 200, height: 100 }, screen, insets);
    expect(viewport).toEqual({ x: 400, y: 350, zoom: 1 });
  });

  it("keeps a wide diagram readable from its left edge", () => {
    const rect = { x: 0, y: 0, width: 5000, height: 400 };
    const viewport = readableFit(rect, screen, { ...insets, left: 32 });

    expect(viewport.zoom).toBe(DETAIL_FROM);
    expect(viewport.x).toBe(32);
    expect(viewport.y).toBeCloseTo(400 - 200 * DETAIL_FROM);
  });
});
