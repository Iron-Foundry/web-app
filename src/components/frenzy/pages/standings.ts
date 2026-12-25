import type { Runner } from "@/components/graph/race";
import { playerPointRows } from "@/lib/frenzyCharts";
import type { FrenzyHistoryPoint, FrenzyTeamSummary } from "@/types/frenzy";

const TIERS_FIRST = ["Easy", "Medium", "Hard", "Elite"];
export const BEST_PLAYERS = 6;

/** A name with its points at each moment, as time in milliseconds and points, oldest first. */
export interface PointLine {
  name: string;
  points: [number, number][];
}

export const rankedTeams = (teams: FrenzyTeamSummary[]): FrenzyTeamSummary[] => teams.toSorted((a, b) => b.total_points - a.total_points);

/** What a team scored in each tier, and with its goals. */
export function scoreParts(team: FrenzyTeamSummary): [string, number][] {
  const tiers = Object.entries(team.tier_points).sort(([a], [b]) => (TIERS_FIRST.indexOf(a) + 1 || 9) - (TIERS_FIRST.indexOf(b) + 1 || 9));
  return ([...tiers, ["Activities", team.activity_points], ["Milestones", team.milestone_points]] as [string, number][]).filter(([, points]) => points > 0);
}

/** The lines with their places by the last value. With `from`, a line starts there at the value it holds then. */
export function runnersFrom(lines: PointLine[], from: number | null): Runner[] {
  const cut = lines.filter(({ points }) => points.length > 0).map(({ name, points }): PointLine => {
    if (!from) return { name, points };
    const before = points.findLast(([at]) => at < from)?.[1] ?? 0;
    return { name, points: [[from, before], ...points.filter(([at]) => at >= from)] };
  });
  const lastOf = ({ points }: PointLine): number => points.at(-1)![1];
  return cut.sort((a, b) => lastOf(b) - lastOf(a)).map((line, i) => ({ ...line, row: { place: i + 1, name: line.name, gained: lastOf(line) } }));
}

/** The running total of a team and then of its best players, or of one player alone. */
export function teamLines(name: string, series: FrenzyHistoryPoint[], player: string): PointLine[] {
  const at = series.map(({ timestamp }) => Date.parse(timestamp));
  const total = series.map(({ total_points }, i): [number, number] => [at[i]!, total_points]);
  if (player !== "all") return [{ name: player, points: total }];
  const { players, rows } = playerPointRows(series);
  return [{ name, points: total }, ...players.slice(0, BEST_PLAYERS).map((rsn): PointLine => ({ name: rsn, points: rows.map((row, i) => [at[i]!, Number(row[rsn] ?? 0)]) }))];
}
