import { useMemo } from "react";
import { createRoute } from "@tanstack/react-router";
import { leaderboardsRoute } from "@/routes/leaderboards";
import { BoardArena } from "@/components/leaderboards/arena/BoardArena";
import { BoardStatus } from "@/components/leaderboards/BoardStatus";
import { useKillcountLeaderboard } from "@/hooks/useLeaderboards";
import { useLeaderboardModels } from "@/hooks/useReference";
import { KILLS } from "@/lib/leaderboards/boardKinds";
import { killcountBoards } from "@/lib/leaderboards/killcounts";

export const leaderboardsKcRoute = createRoute({
  getParentRoute: () => leaderboardsRoute,
  path: "kc",
  component: KcLeaderboardTab,
});

function KcLeaderboardTab(): React.ReactElement {
  const { data: bosses, isError } = useKillcountLeaderboard();
  const { data: models, isPending } = useLeaderboardModels();
  const boards = useMemo(() => killcountBoards(bosses ?? [], models), [bosses, models]);
  if (!bosses) return <BoardStatus hasFailed={isError} />;
  return <BoardArena boards={boards} kind={KILLS} noun="boss" gear={models?.gear} isReady={!isPending} />;
}
