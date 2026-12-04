import { describe, expect, it } from "vitest";

import { stackTops } from "../place";

describe("stackTops", () => {
  it.each([
    {
      name: "keeps each slot at its wish when there is room",
      slots: [
        { height: 10, wanted: 0 },
        { height: 10, wanted: 100 },
      ],
      tops: [0, 100],
    },
    {
      name: "parts slots that want the same spot evenly around it",
      slots: [
        { height: 10, wanted: 0 },
        { height: 10, wanted: 0 },
      ],
      tops: [-10, 10],
    },
    {
      name: "keeps the order when the wishes are reversed",
      slots: [
        { height: 10, wanted: 100 },
        { height: 10, wanted: 0 },
      ],
      tops: [40, 60],
    },
    {
      name: "lets a slot without a wish follow the one before",
      slots: [{ height: 10, wanted: 50 }, { height: 10 }],
      tops: [50, 70],
    },
  ])("$name", ({ slots, tops }) => {
    expect(stackTops(slots, 10)).toEqual(tops);
  });
});
