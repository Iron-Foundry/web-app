import type { MetricParticipation } from "@/types/competitions";

/** The standings rows a competition tab builds from WOM participations: players and teams over all modes of a raid. */

function sanitizeParticipations(ps: MetricParticipation[]): MetricParticipation[] {
  return ps.map((p) => ({
    ...p,
    gained: Math.max(0, p.gained),
    start: Math.max(0, p.start),
    end: Math.max(0, p.end),
  }));
}

export interface RaidPlayerRow {
  rank: number;
  player_name: string;
  team_name: string | null;
  variants: Record<string, number>;
  total: number;
}

export function buildRaidRows(
  variantData: { metric: string; participations: MetricParticipation[] }[],
): RaidPlayerRow[] {
  const players = new Map<string, RaidPlayerRow>();

  for (const { metric, participations } of variantData) {
    for (const p of sanitizeParticipations(participations)) {
      if (!players.has(p.player_name)) {
        players.set(p.player_name, {
          rank: 0,
          player_name: p.player_name,
          team_name: p.team_name,
          variants: {},
          total: 0,
        });
      }
      const row = players.get(p.player_name)!;
      row.variants[metric] = p.gained;
      row.total += p.gained;
    }
  }

  return [...players.values()]
    .sort((a, b) => b.total - a.total)
    .map((row, i) => ({ ...row, rank: i + 1 }));
}

export interface RaidTeamRow {
  rank: number;
  team_name: string;
  variants: Record<string, number>;
  total: number;
  members: RaidPlayerRow[];
}

export function buildRaidTeamRows(rows: RaidPlayerRow[]): RaidTeamRow[] {
  const teams = new Map<string, RaidTeamRow>();

  for (const row of rows) {
    const key = row.team_name ?? "__none__";
    if (!teams.has(key)) {
      teams.set(key, {
        rank: 0,
        team_name: key === "__none__" ? "No Team" : key,
        variants: {},
        total: 0,
        members: [],
      });
    }
    const team = teams.get(key)!;
    team.members.push(row);
    team.total += row.total;
    for (const [m, v] of Object.entries(row.variants)) {
      team.variants[m] = (team.variants[m] ?? 0) + v;
    }
  }

  return [...teams.values()]
    .sort((a, b) => b.total - a.total)
    .map((t, i) => ({
      ...t,
      rank: i + 1,
      members: [...t.members].sort((a, b) => b.total - a.total),
    }));
}
