import { describe, expect, test } from "bun:test";
import { percentileOf } from "@/components/frenzy/players/three/percentile";

// A fixed sequence with many repeats, so the test needs no random source.
const VALUES = Array.from({ length: 2001 }, (_, i) => ((i * 7919) % 613) / 10 - 30);
const sortedAt = (values: number[], share: number): number =>
  [...values].sort((a, b) => a - b)[Math.floor((values.length - 1) * share)] ?? 0;

describe("percentile", () => {
  test.each([0, 0.005, 0.5, 0.995, 1])("share %p matches a full sort", (share) => {
    const before = [...VALUES];
    expect(percentileOf(VALUES, share)).toBe(sortedAt(VALUES, share));
    expect(VALUES).toEqual(before);
  });

  test.each([
    [[], 0],
    [[4], 4],
  ])("short list %p gives %p", (values, expected) => {
    expect(percentileOf(values, 0.995)).toBe(expected);
  });
});
