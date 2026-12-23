import { resolveFilterRank } from "@/lib/leaderboardRanks";
import type { RankingPlayer } from "@/types/leaderboard";
import { isNamed } from "./boards";
import { plainName } from "./entries";

/** Up to this many matches of a search all stand up on the mountain. */
const FEW = 5;

/** A ranked player with a plain name and the progression rank they hold, if any. */
export interface RankedMember extends RankingPlayer {
  gem: string | null;
}

export interface RankingFilter {
  rank: string | null;
  wom: string | null;
  /** Trimmed and in lower case. */
  search: string;
}

export function rankedMembers(players: RankingPlayer[]): RankedMember[] {
  return players.map((player) => ({ ...player, rsn: plainName(player.rsn), gem: resolveFilterRank({ clan_rank: player.clan_rank, discord_rank: player.clan_rank }) }));
}

export function passesRanking({ rsn, gem, rank }: RankedMember, filter: RankingFilter): boolean {
  return (!filter.rank || gem === filter.rank) && (!filter.wom || rank === filter.wom) && rsn.toLowerCase().includes(filter.search);
}

/** Who stands up after the filter changes: the player with that full name, else all matches when they are few, or first place with no filter. */
export function standingPlayers(players: RankedMember[], filter: RankingFilter): number[] {
  const found = players.flatMap((player, i) => (passesRanking(player, filter) ? [i] : []));
  const named = found.find((i) => isNamed(players[i]!.rsn, filter.search));
  if (named !== undefined) return [named];
  if (found.length === players.length) return players.length ? [0] : [];
  return found.length < FEW ? found : [];
}

export interface PointsPart {
  label: string;
  value: number;
  color: string;
}

/** PvM, Skilling, and the points that prestige adds on top of both. */
export function pointsParts({ points, boss_points: pvm, skill_points: skill }: RankingPlayer): PointsPart[] {
  return [
    { label: "PvM", value: pvm, color: "#f97316" },
    { label: "Skilling", value: skill, color: "#3b82f6" },
    { label: "Prestige", value: Math.max(0, points - pvm - skill), color: "#facc15" },
  ].filter(({ value }) => value > 0);
}

export function shareOf(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

export function timeAgo(iso: string, now = Date.now()): string {
  const hours = Math.floor((now - new Date(iso).getTime()) / 3_600_000);
  if (hours < 1) return "just now";
  return hours < 24 ? `${hours}h ago` : `${Math.floor(hours / 24)}d ago`;
}
