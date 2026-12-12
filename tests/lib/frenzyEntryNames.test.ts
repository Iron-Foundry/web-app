import { expect, test } from "bun:test";
import { isFreeName, takenNames } from "@/lib/frenzyEntryNames";
import type { FrenzyTierEntry } from "@/types/frenzyTemplate";

function entry(name: string): FrenzyTierEntry {
  return {
    name, unit: "", req_factor: 1, multiplier: 1,
    tier1: 1, tier2: 2, tier3: 3, tier4: 4,
    tier1_points: 1, tier2_points: 1, tier3_points: 1, tier4_points: 1,
  };
}

const ACTIVITIES = [entry("Wintertodt")];
const MILESTONES = { killcount: [entry("Vorkath"), entry("")], experience: [entry("Sailing")] };

test("takenNames covers both kinds and frees the row's own name", () => {
  const taken = takenNames(ACTIVITIES, MILESTONES, "Vorkath");
  expect([...taken].sort()).toEqual(["sailing", "wintertodt"]);
});

test.each([
  ["Vorkath", true],
  ["SAILING", false],
  ["Zulrah", true],
])("isFreeName %s is %s", (name, free) => {
  expect(isFreeName(name, takenNames(ACTIVITIES, MILESTONES, "Vorkath"))).toBe(free);
});
