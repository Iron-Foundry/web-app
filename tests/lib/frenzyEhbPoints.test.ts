import { expect, test } from "bun:test";
import { calcTierEntryPoints } from "@/lib/frenzy";
import { milestoneRate, rateLine, tierPointsFromRate, type MilestoneRate } from "@/lib/frenzyEhbPoints";
import type { EfficiencyRate } from "@/types/reference";
import type { FrenzyTierEntry } from "@/types/frenzyTemplate";

const VORKATH: FrenzyTierEntry = {
  name: "Vorkath", unit: "KC", req_factor: 1, multiplier: 1.5,
  tier1: 50, tier2: 150, tier3: 300, tier4: 500,
  tier1_points: 16, tier2_points: 47, tier3_points: 94, tier4_points: 156,
};

function rate(metric: string, kind: "ehb" | "ehp", value: number): EfficiencyRate {
  return { metric, kind, rate: value, payload: {}, updated_at: "2026-12-12T00:00:00Z" };
}

const RATES = [
  rate("vorkath", "ehb", 32), rate("sailing", "ehp", 120000),
  rate("callisto", "ehb", 32), rate("artio", "ehb", 38),
];
const BOSSES = new Map([
  ["vorkath", "vorkath"], ["scurrius", "scurrius"], ["callisto", "callisto"], ["artio", "artio"],
]);
const GROUP: MilestoneRate = { kind: "ehb", rate: 35, members: [{ name: "Callisto", rate: 32 }, { name: "Artio", rate: 38 }] };

// The same cases as api-backend test_frenzy_tier_points.py, so both sides score alike.
test.each([
  [49, 0],
  [50, 16],
  [299, 63],
  [300, 157],
  [500, 470],
])("calcTierEntryPoints at %i is %i, as the API", (kills, points) => {
  expect(calcTierEntryPoints(VORKATH, kills)).toBe(points);
});

test("tierPointsFromRate pays each tier its total hours", () => {
  expect(tierPointsFromRate(VORKATH, 32, 10)).toEqual({
    tier1_points: 16, tier2_points: 47, tier3_points: 94, tier4_points: 156,
  });
});

test.each([
  ["killcount", "Vorkath", { kind: "ehb", rate: 32 }],
  ["experience", "Sailing", { kind: "ehp", rate: 120000 }],
  ["killcount", "Scurrius", null],
  ["experience", "Vorkath", null],
  ["killcount", "Callisto / Artio", GROUP],
  ["killcount", "Callisto / Scurrius", null],
] as const)("milestoneRate for %s %s", (category, name, expected) => {
  expect(milestoneRate(category, name, RATES, BOSSES)).toEqual(expected);
});

test("rateLine names the unit and a group's bosses", () => {
  expect(rateLine({ kind: "ehb", rate: 32 })).toBe("EHB 32 kills/h");
  expect(rateLine({ kind: "ehp", rate: 120000 })).toBe("EHP 120,000 XP/h, highest method");
  expect(rateLine(GROUP)).toBe("EHB 35 kills/h, the average of Callisto 32 and Artio 38");
});
