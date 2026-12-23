import { describe, expect, test } from "bun:test";
import { crewOf, playerOutfit } from "@/lib/leaderboards/outfits";

const gear = { sapphire: "sapphire.glb", ruby: "ruby.glb" };

describe("player gear", () => {
  test.each([["Ruby", "ruby.glb"], ["Guest", "sapphire.glb"], [null, "sapphire.glb"]])("rank %s wears %s", (rank, model) => {
    expect(playerOutfit(gear, { rank })).toBe(model);
  });

  test("unnamed members stand last in stone", () => {
    const members = [{ name: "Ann", rank: "Ruby" }, { name: "Bob", rank: null }];
    expect(crewOf({ name: "Ann +4", rank: "Ruby", value: 1, members, missing: 6 }, gear)).toEqual([
      { model: "ruby.glb", stone: false },
      { model: "sapphire.glb", stone: false },
      ...Array.from({ length: 3 }, () => ({ model: "sapphire.glb", stone: true })),
    ]);
  });
});
