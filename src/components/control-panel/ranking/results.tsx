import { VirtualLines } from "@/components/lists/VirtualLines";
import { useRankingResults } from "@/hooks/useLeaderboards";
import type { RankingPlayer } from "@/types/leaderboard";

const share = (part: number, { boss_points, skill_points }: RankingPlayer): string => `${part.toLocaleString()} (${Math.round((part / Math.max(1, boss_points + skill_points)) * 100)}%)`;

const PlayerLine = ({ place, player }: { place: number; player: RankingPlayer }): React.ReactElement => (
  <div className="cp-player">
    <span>{place}</span><b>{player.rsn}</b><b>{player.points.toLocaleString()}</b><span>{player.rank}</span>
    <span>PvM {share(player.boss_points, player)}</span><span>Skills {share(player.skill_points, player)}</span><span>{player.username ?? "-"}</span>
  </div>
);

/** More than the clan can hold, so one request reads all players. */
const ALL_PLAYERS = 5000;

/** The players of one rank, or of all ranks, in one virtual list. */
export function Players({ rank }: { rank?: string }): React.ReactElement {
  const { data, isError } = useRankingResults(0, ALL_PLAYERS, rank);
  if (isError) return <p className="text-destructive">Failed to load the ranking.</p>;
  if (!data) return <p>Loading...</p>;
  if (!data.players.length) return <p>No players.</p>;
  return <VirtualLines items={data.players.map((player, i) => ({ place: i + 1, player }))} size={38} keyOf={(line) => line.player.rsn}>{(line) => <PlayerLine {...line} />}</VirtualLines>;
}
