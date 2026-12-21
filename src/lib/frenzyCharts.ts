import type { FrenzyEventHistoryTeam, FrenzyHistoryPoint } from "@/types/frenzy";
import type { FrenzySubmissionType } from "@/types/frenzySubmission";

export type TimeRange = "all" | "30d" | "7d" | "24h";
export type TypeFilter = FrenzySubmissionType | "all";

export const TIME_RANGES: { value: TimeRange; label: string }[] = [
  { value: "all", label: "All time" },
  { value: "30d", label: "30 days" },
  { value: "7d", label: "7 days" },
  { value: "24h", label: "24h" },
];

export function rangeCutoff(range: TimeRange, now: Date = new Date()): string | null {
  if (range === "all") return null;
  const cutoff = new Date(now);
  if (range === "24h") cutoff.setHours(cutoff.getHours() - 24);
  else cutoff.setDate(cutoff.getDate() - (range === "7d" ? 7 : 30));
  return cutoff.toISOString();
}

export function filterByTimeRange(
  teams: FrenzyEventHistoryTeam[],
  range: TimeRange,
  now: Date = new Date(),
): FrenzyEventHistoryTeam[] {
  const iso = rangeCutoff(range, now);
  if (!iso) return teams;
  return teams.map((t) => ({ ...t, series: t.series.filter((p) => p.timestamp >= iso) }));
}

export function buildDailyData(teams: FrenzyEventHistoryTeam[]): Record<string, string | number>[] {
  const day = (ts: string): string => new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const dates = Array.from(new Set(teams.flatMap((t) => t.series.map((p) => day(p.timestamp)))));
  return dates.map((date) => {
    const row: Record<string, string | number> = { date };
    for (const team of teams) {
      const points = team.series.filter((p) => day(p.timestamp) === date);
      const gained = points.reduce((acc, p, i, arr) => acc + (p.total_points - (i === 0 ? 0 : (arr[i - 1]?.total_points ?? 0))), 0);
      row[team.name] = Math.floor(gained);
    }
    return row;
  });
}

function withDeltas(raw: FrenzyHistoryPoint[]): (FrenzyHistoryPoint & { delta: number })[] {
  return raw.map((p, i) => ({ ...p, delta: i === 0 ? p.total_points : p.total_points - (raw[i - 1]?.total_points ?? 0) }));
}

function matchesType(p: FrenzyHistoryPoint, type: TypeFilter): boolean {
  return type === "all" || p.submission_type === type;
}

/** Re-accumulates the points of the filtered submissions: the team's, or one player's own share. */
export function recomputeSeries(raw: FrenzyHistoryPoint[], type: TypeFilter, player: string): FrenzyHistoryPoint[] {
  let cumulative = 0;
  return withDeltas(raw)
    .filter((p) => matchesType(p, type) && (player === "all" || p.player_gains[player] !== undefined))
    .map((p) => {
      const gain = player === "all" ? p.delta : (p.player_gains[player] ?? 0);
      cumulative += gain;
      const player_gains = player === "all" ? p.player_gains : { [player]: gain };
      return { ...p, total_points: cumulative, player_gains };
    });
}

export interface PlayerPointRows {
  /** The players by their final total, highest first. */
  players: string[];
  /** One row a submission: its `time` label and each player's running total. */
  rows: Record<string, string | number>[];
}

/** Each player's running total at each submission, from each submission's player gains. */
export function playerPointRows(series: FrenzyHistoryPoint[]): PlayerPointRows {
  const totals: Record<string, number> = {};
  for (const p of series) for (const rsn of Object.keys(p.player_gains)) totals[rsn] = 0;
  const rows = series.map((p) => {
    for (const [rsn, gain] of Object.entries(p.player_gains)) totals[rsn] = (totals[rsn] ?? 0) + gain;
    const time = new Date(p.timestamp).toLocaleDateString(undefined, { month: "short", day: "numeric" });
    return { time, ...Object.fromEntries(Object.entries(totals).map(([rsn, v]) => [rsn, Math.floor(v)])) };
  });
  const players = Object.keys(totals).sort((a, b) => (totals[b] ?? 0) - (totals[a] ?? 0));
  return { players, rows };
}

/** A distinct colour for the player at `index`, spread round the hue wheel by the golden angle. */
export function playerColor(index: number): string {
  return `hsl(${Math.round((index * 137.5) % 360)},65%,58%)`;
}

/** Each player's summed gains over the submissions of `type`, for all players or one. */
export function recomputeContribution(raw: FrenzyHistoryPoint[], type: TypeFilter, player: string): Record<string, number> {
  const contribution: Record<string, number> = {};
  for (const p of raw) {
    if (!matchesType(p, type)) continue;
    for (const [rsn, gain] of Object.entries(p.player_gains)) {
      if (player === "all" || rsn === player) contribution[rsn] = (contribution[rsn] ?? 0) + gain;
    }
  }
  return contribution;
}
