import { groupMembers } from "@/lib/frenzyEntryNames";
import { roundHalfUp } from "@/lib/frenzyPoints";
import type { EfficiencyRate } from "@/types/reference";
import type { FrenzyTierEntry } from "@/types/frenzyTemplate";

export type TierPoints = Pick<FrenzyTierEntry, "tier1_points" | "tier2_points" | "tier3_points" | "tier4_points">;

/** The rate that turns a milestone into hours: kills per hour for a boss, XP per hour for a skill. */
export interface MilestoneRate {
  kind: "ehb" | "ehp";
  rate: number;
  /** The rate of each boss of a group, which `rate` averages; absent for one boss. */
  members?: { name: string; rate: number }[];
}

/** The milestone categories whose names map to a WOM rate. */
export type RatedCategory = "killcount" | "experience";

function singleRate(kind: "ehb" | "ehp", name: string, rates: EfficiencyRate[], bossSlugs: Map<string, string>): number | null {
  const metric = kind === "ehb" ? bossSlugs.get(name.toLowerCase()) : name.toLowerCase();
  const hit = metric ? rates.find((r) => r.kind === kind && r.metric === metric) : undefined;
  return hit && hit.rate > 0 ? hit.rate : null;
}

/**
 * The WOM rate for a milestone name, or null when WOM lacks the name or any boss of its group.
 * A group's rate is the plain average of its bosses' rates. `bossSlugs` maps a boss name to its WOM slug.
 */
export function milestoneRate(
  category: RatedCategory,
  name: string,
  rates: EfficiencyRate[],
  bossSlugs: Map<string, string>,
): MilestoneRate | null {
  const kind = category === "killcount" ? "ehb" : "ehp";
  const members = groupMembers(name).map((m) => ({ name: m, rate: singleRate(kind, m, rates, bossSlugs) }));
  if (members.length === 0 || members.some((m) => m.rate === null)) return null;
  const known = members.map((m) => ({ name: m.name, rate: m.rate ?? 0 }));
  const rate = known.reduce((sum, m) => sum + m.rate, 0) / known.length;
  return known.length > 1 ? { kind, rate, members: known } : { kind, rate };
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

/** The rate line under a milestone name, such as `EHB 32 kills/h`, with the bosses a group averages. */
export function rateLine(rate: MilestoneRate): string {
  if (rate.kind === "ehp") return `EHP ${Math.round(rate.rate).toLocaleString()} XP/h, highest method`;
  const kills = (value: number): string => value.toLocaleString(undefined, { maximumFractionDigits: 1 });
  const line = `EHB ${kills(rate.rate)} kills/h`;
  if (!rate.members) return line;
  const parts = rate.members.map((m) => `${m.name} ${kills(m.rate)}`);
  return `${line}, the average of ${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
}
