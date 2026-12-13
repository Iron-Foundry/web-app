import { expect, test } from "bun:test";
import { isFreeName, matchesName, takenNames } from "@/lib/frenzyEntryNames";
import type { FrenzyTierEntry } from "@/types/frenzyTemplate";

function entry(name: string): FrenzyTierEntry {
  return {
    name, unit: "", req_factor: 1, multiplier: 1,
    tier1: 1, tier2: 2, tier3: 3, tier4: 4,
    tier1_points: 1, tier2_points: 1, tier3_points: 1, tier4_points: 1,
  };
}

const ACTIVITIES = [entry("Wintertodt")];
const MILESTONES = {
  killcount: [entry("Vorkath"), entry(""), entry("Callisto / Artio")],
  experience: [entry("Sailing")],
};

test.each([
  ["Vorkath", ["artio", "callisto", "sailing", "wintertodt"]],
  ["Callisto / Artio", ["sailing", "vorkath", "wintertodt"]],
])("takenNames splits groups and frees row %s", (own, names) => {
  expect([...takenNames(ACTIVITIES, MILESTONES, own)].sort()).toEqual(names);
});

test.each([
  ["Vorkath", true],
  ["SAILING", false],
  ["Zulrah", true],
])("isFreeName %s is %s", (name, free) => {
  expect(isFreeName(name, takenNames(ACTIVITIES, MILESTONES, "Vorkath"))).toBe(free);
});

test.each([
  ["Nightmare", "The Nightmare", true],
  ["Phosani's Nightmare", "phosanis", true],
  ["The Gauntlet", "gauntlet", true],
  ["Vorkath", "The Nightmare", false],
])("matchesName %s for %s is %s", (name, query, hit) => {
  expect(matchesName(name, query)).toBe(hit);
});
