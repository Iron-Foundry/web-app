import { useMemo } from "react";
import { createRoute } from "@tanstack/react-router";
import { leaderboardsRoute } from "@/routes/leaderboards";
import { BoardStatus } from "@/components/leaderboards/BoardStatus";
import { RankingBoard } from "@/components/leaderboards/ranking/RankingBoard";
import { useRankingResults, useRankingStats } from "@/hooks/useLeaderboards";
import { useLeaderboardModels } from "@/hooks/useReference";
import { rankedMembers } from "@/lib/leaderboards/ranking";

/** More than the clan can hold: the mountain shows all ranked players at once. */
const ALL_PLAYERS = 5000;

export const leaderboardsRankingRoute = createRoute({
  getParentRoute: () => leaderboardsRoute,
  path: "ranking",
  component: RankingLeaderboardTab,
});

function RankingLeaderboardTab(): React.ReactElement {
  const { data: results, isError } = useRankingResults(0, ALL_PLAYERS);
  const { data: stats } = useRankingStats();
  const { data: models, isPending } = useLeaderboardModels();
  const players = useMemo(() => rankedMembers(results?.players ?? []), [results]);
  if (!results) return <BoardStatus hasFailed={isError} />;
  if (!players.length) return <p className="text-muted-foreground">No ranked players yet.</p>;
  return <RankingBoard players={players} stats={stats} models={models} isReady={!isPending} />;
}
