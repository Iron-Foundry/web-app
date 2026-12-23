import { useMemo } from "react";
import { createRoute } from "@tanstack/react-router";
import { leaderboardsRoute } from "@/routes/leaderboards";
import { BoardArena } from "@/components/leaderboards/arena/BoardArena";
import { BoardStatus } from "@/components/leaderboards/BoardStatus";
import { useClogLeaderboard, usePbLeaderboard } from "@/hooks/useLeaderboards";
import { useLeaderboardModels } from "@/hooks/useReference";
import { TIMES } from "@/lib/leaderboards/boardKinds";
import { knownRanks, personalBestBoards } from "@/lib/leaderboards/personalBests";

export const leaderboardsPbRoute = createRoute({
  getParentRoute: () => leaderboardsRoute,
  path: "pb",
  component: PbLeaderboardTab,
});

function PbLeaderboardTab(): React.ReactElement {
  const { data: entries, isError } = usePbLeaderboard();
  const { data: logs } = useClogLeaderboard();
  const { data: models, isPending } = useLeaderboardModels();
  /* A team record names its members in one text with no ranks, so their ranks come from the boards that name them alone. */
  const ranks = useMemo(() => knownRanks([...(entries ?? []), ...(logs ?? [])]), [entries, logs]);
  const boards = useMemo(() => personalBestBoards(entries ?? [], ranks, models), [entries, ranks, models]);
  if (!entries) return <BoardStatus hasFailed={isError} />;
  return <BoardArena boards={boards} kind={TIMES} noun="activity" gear={models?.gear} isReady={!isPending} />;
}
