import type { FrenzyActivity, FrenzyItem, FrenzyMilestone, FrenzyMultiplier, FrenzySource } from "@/types/frenzyTemplate";
import type { FrenzyTeamProgress, TeamScoreBreakdown } from "@/types/frenzy";
import { roundHalfUp } from "@/lib/frenzyPoints";

export const TEAM_COLORS = [
  "hsl(220,70%,55%)",
  "hsl(140,60%,45%)",
  "hsl(280,65%,60%)",
  "hsl(30,80%,55%)",
  "hsl(0,65%,55%)",
  "hsl(180,55%,45%)",
  "hsl(55,75%,50%)",
  "hsl(320,65%,60%)",
];

export function buildTeamColors(teamNames: string[]): Record<string, string> {
  return Object.fromEntries(
    teamNames.map((n, i) => [n, TEAM_COLORS[i % TEAM_COLORS.length] ?? "#888"]),
  );
}

/** Each copy up to `required` scores the item's points, and each next copy up to `duplicate_required` scores half. */
export function calcItemPoints(item: FrenzyItem, obtained: number): number {
  const required = item.required ?? 1;
  const dupRequired = item.duplicate_required ?? 1;
  const basePoints = roundHalfUp(item.points);
  const dupPoints = roundHalfUp(basePoints / 2);
  const baseCopies = Math.min(obtained, required);
  const dupCopies = Math.min(Math.max(0, obtained - required), Math.max(0, dupRequired));
  return baseCopies * basePoints + dupCopies * dupPoints;
}

/** The sum of each reached tier's own points; all four reached apply the multiplier. */
export function calcTierEntryPoints(
  entry: FrenzyActivity | FrenzyMilestone,
  currentValue: number,
): number {
  const tiers: [number, number][] = [
    [entry.tier1, entry.tier1_points],
    [entry.tier2, entry.tier2_points],
    [entry.tier3, entry.tier3_points],
    [entry.tier4, entry.tier4_points],
  ];
  const reached = tiers.filter(([threshold]) => currentValue >= threshold);
  const base = reached.reduce((sum, [, points]) => sum + (points ?? 0), 0);
  return roundHalfUp(reached.length === tiers.length ? base * entry.multiplier : base);
}

/** How many of each item name a team holds, summed over all cards. Progress keys are `tier.source.item`. */
export function itemCountsByName(
  tiers: Record<string, { sources: FrenzySource[] }>,
  itemProgress: Record<string, number>,
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const [tierName, tier] of Object.entries(tiers)) {
    for (const source of tier.sources ?? []) {
      for (const item of source.items ?? []) {
        counts[item.name] = (counts[item.name] ?? 0) + (itemProgress[`${tierName}.${source.name}.${item.name}`] ?? 0);
      }
    }
  }
  return counts;
}

/** One of each required item unlocks a multiplier, whatever count the card asks for. */
export function isMultiplierUnlocked(mult: FrenzyMultiplier, itemCounts: Record<string, number>): boolean {
  return mult.requirement.every((req) => (itemCounts[req] ?? 0) > 0);
}

function calcSourcePoints(
  tierName: string,
  source: FrenzySource,
  itemProgress: Record<string, number>,
  unlockedMultipliers: FrenzyMultiplier[],
): number {
  let pts = 0;
  for (const item of source.items) {
    const key = `${tierName}.${source.name}.${item.name}`;
    const obtained = itemProgress[key] ?? 0;
    pts += calcItemPoints(item, obtained);
  }
  const factor = unlockedMultipliers
    .filter((m) => m.affects.includes(source.name))
    .reduce((acc, m) => acc * m.factor, 1);
  return roundHalfUp(pts * factor);
}

function calcTotalPoints(
  tiers: Record<string, { sources: FrenzySource[] }>,
  activities: FrenzyActivity[],
  milestones: Record<string, FrenzyMilestone[]>,
  multipliers: FrenzyMultiplier[],
  progress: FrenzyTeamProgress,
): TeamScoreBreakdown {
  const { item_progress, activity_progress, milestone_progress } = progress;

  const counts = itemCountsByName(tiers, item_progress);
  const unlocked = multipliers.filter((m) => isMultiplierUnlocked(m, counts));

  const tier_points: Record<string, number> = {};
  for (const [tierName, tierData] of Object.entries(tiers)) {
    let t = 0;
    for (const source of tierData.sources) {
      t += calcSourcePoints(tierName, source, item_progress, unlocked);
    }
    tier_points[tierName] = t;
  }

  const activity_points = activities.reduce(
    (acc, act) => acc + calcTierEntryPoints(act, activity_progress[act.name] ?? 0),
    0,
  );

  let milestone_points = 0;
  for (const entries of Object.values(milestones)) {
    for (const entry of entries) {
      milestone_points += calcTierEntryPoints(entry, milestone_progress[entry.name] ?? 0);
    }
  }

  const total = Object.values(tier_points).reduce((a, b) => a + b, 0) + activity_points + milestone_points;
  return { tier_points, activity_points, milestone_points, total };
}

export function getTiersCompleted(
  entry: FrenzyActivity | FrenzyMilestone,
  currentValue: number,
): number {
  return [entry.tier1, entry.tier2, entry.tier3, entry.tier4].filter((t) => currentValue >= t).length;
}
