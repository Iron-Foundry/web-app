import { expect, test } from "bun:test";
import { isMultiplierUnlocked, itemCountsByName } from "@/lib/frenzy";
import type { FrenzyItem, FrenzyMultiplier } from "@/types/frenzyTemplate";

function item(name: string): FrenzyItem {
  return { name, points: 100, required: 3, duplicate_required: 1, icon_url: null, drop_denom: null, kph: null };
}

const TIERS = {
  "Tier 1": { sources: [{ name: "Giant Mole", hovertext: "", icon_url: "", items: [item("Mole claw")] }] },
  "Tier 2": { sources: [{ name: "Pets", hovertext: "", icon_url: "", items: [item("Baby Mole")] }] },
};
const MOLE: FrenzyMultiplier = { name: "Moletiplier", description: "", affects: ["Giant Mole"], factor: 1.5, requirement: ["Baby Mole", "Mole claw"] };

test.each([
  [{ "Tier 2.Pets.Baby Mole": 1, "Tier 1.Giant Mole.Mole claw": 1 }, true],
  [{ "Tier 2.Pets.Baby Mole": 1 }, false],
  [{}, false],
])("one of each item unlocks (%o)", (progress, unlocked) => {
  expect(isMultiplierUnlocked(MOLE, itemCountsByName(TIERS, progress))).toBe(unlocked);
});
