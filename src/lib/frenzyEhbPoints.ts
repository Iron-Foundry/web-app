import { roundHalfUp } from "@/lib/frenzyPoints";
import type { EfficiencyRate } from "@/types/reference";
import type { FrenzyTierEntry } from "@/types/frenzyTemplate";

export type TierPoints = Pick<FrenzyTierEntry, "tier1_points" | "tier2_points" | "tier3_points" | "tier4_points">;

/** The rate that turns a milestone into hours: kills per hour for a boss, XP per hour for a skill. */
export interface MilestoneRate {
  kind: "ehb" | "ehp";
  rate: number;
}

/** The milestone categories whose names map to a WOM rate. */
export type RatedCategory = "killcount" | "experience";

/** The WOM rate for a milestone name, or null when WOM has none. `bossSlugs` maps a boss name to its WOM slug. */
export function milestoneRate(
  category: RatedCategory,
  name: string,
  rates: EfficiencyRate[],
  bossSlugs: Map<string, string>,
): MilestoneRate | null {
  const kind = category === "killcount" ? "ehb" : "ehp";
  const metric = kind === "ehb" ? bossSlugs.get(name.toLowerCase()) : name.toLowerCase();
  const hit = metric ? rates.find((r) => r.kind === kind && r.metric === metric) : undefined;
  return hit && hit.rate > 0 ? { kind, rate: hit.rate } : null;
}

/** Each tier pays the hours to reach its threshold times `pointsPerHour`, rounded half up. */
export function tierPointsFromRate(entry: FrenzyTierEntry, rate: number, pointsPerHour: number): TierPoints {
  const pay = (threshold: number): number => roundHalfUp((threshold / rate) * pointsPerHour);
  return {
    tier1_points: pay(entry.tier1),
    tier2_points: pay(entry.tier2),
    tier3_points: pay(entry.tier3),
    tier4_points: pay(entry.tier4),
  };
}

/** The rate line under a milestone name, such as `EHB 32 kills/h`. */
export function rateLine(rate: MilestoneRate): string {
  return rate.kind === "ehb"
    ? `EHB ${rate.rate.toLocaleString()} kills/h`
    : `EHP ${Math.round(rate.rate).toLocaleString()} XP/h, highest method`;
}
