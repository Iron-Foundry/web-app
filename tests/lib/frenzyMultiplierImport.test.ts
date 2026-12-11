import { describe, expect, test } from "bun:test";
import { type MergeMode, mergeMultipliers, parseMultipliers, unmatchedNames } from "@/lib/frenzyMultiplierImport";
import type { FrenzyMultiplier } from "@/types/frenzyTemplate";

const MOLE = {
  name: "Moletiplier",
  description: "Requirements: Baby Mole",
  affects: ["Giant Mole"],
  factor: 1.5,
  requirement: ["Baby Mole"],
  unlocked: false,
};
const KEPT: FrenzyMultiplier = { name: "Moletiplier", description: "Requirements: Baby Mole", affects: ["Giant Mole"], factor: 1.5, requirement: ["Baby Mole"] };

function mult(name: string, factor = 1.5): FrenzyMultiplier {
  return { name, description: "", affects: [], factor, requirement: [] };
}

describe("parseMultipliers", () => {
  test.each([
    ["a bare list", JSON.stringify([MOLE])],
    ["an object with a list", JSON.stringify({ multipliers: [MOLE], tiers: {} })],
    ["a pasted key fragment", `"multipliers": ${JSON.stringify([MOLE])},`],
  ])("reads %s and drops unknown fields", (_shape, text) => {
    expect(parseMultipliers(text)).toEqual({ ok: true, multipliers: [KEPT] });
  });

  test.each([
    ["not json", "multipliers: nope"],
    ["no list", JSON.stringify({ tiers: {} })],
    ["an empty list", "[]"],
    ["a zero factor", JSON.stringify([{ ...MOLE, factor: 0 }])],
    ["a missing name", JSON.stringify([{ ...MOLE, name: " " }])],
    ["a bad requirement", JSON.stringify([{ ...MOLE, requirement: "Baby Mole" }])],
  ])("refuses %s", (_case, text) => {
    expect(parseMultipliers(text).ok).toBe(false);
  });
});

test("unmatched names list sources and items", () => {
  const found = unmatchedNames([{ ...KEPT, affects: ["Giant Mole", "Commander Ziliana"], requirement: ["Baby Mole", "Ring of the Gods.Tyrannical Ring"] }], {
    sources: ["Giant Mole"],
    items: ["Baby Mole"],
  });
  expect(found).toEqual([
    { multiplier: "Moletiplier", kind: "source", name: "Commander Ziliana" },
    { multiplier: "Moletiplier", kind: "item", name: "Ring of the Gods.Tyrannical Ring" },
  ]);
});

test.each<[MergeMode, FrenzyMultiplier[]]>([
  ["replace", [mult("Dye Hard", 2), mult("Eye Spy")]],
  ["add", [mult("Old"), mult("Dye Hard", 2), mult("Eye Spy")]],
])("merge %s keeps order and updates by name", (mode, expected) => {
  const current = [mult("Old"), mult("Dye Hard", 1.4)];
  expect(mergeMultipliers(current, [mult("Dye Hard", 2), mult("Eye Spy")], mode)).toEqual(expected);
});
