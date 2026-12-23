export interface WomStats {
  member_count: number | null;
  total_ehb: number | null;
}

export interface ClanStats {
  total_gp: number;
}

export interface CompetitionFixture {
  id: number;
  title: string;
  metric: string;
  metrics: string[];
  status: "ongoing" | "upcoming" | "finished";
  startsAt: string;
  endsAt: string;
  participantCount?: number;
}

export interface Participation {
  player_name: string;
  gained: number;
}

export interface PlayerPublic {
  rsn: string;
  points: number;
  join_date: string | null;
  total_loot_value: number | null;
  stats_opt_out: boolean;
}
