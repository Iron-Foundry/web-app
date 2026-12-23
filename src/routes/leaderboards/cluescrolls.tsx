import { useMemo } from "react";
import { createRoute } from "@tanstack/react-router";
import { leaderboardsRoute } from "@/routes/leaderboards";
import { BoardStatus } from "@/components/leaderboards/BoardStatus";
import { ClueSteps } from "@/components/leaderboards/cluescrolls/ClueSteps";
import { useCluescrollLeaderboard } from "@/hooks/useLeaderboards";
import { useCasketDrops, useLeaderboardModels } from "@/hooks/useReference";
import { clueBoards } from "@/lib/leaderboards/clues";

export const leaderboardsCluescrollsRoute = createRoute({
  getParentRoute: () => leaderboardsRoute,
  path: "cluescrolls",
  component: CluescrollsLeaderboardTab,
});

function CluescrollsLeaderboardTab(): React.ReactElement {
  const { data: tiers, isError } = useCluescrollLeaderboard();
  const { data: models, isPending } = useLeaderboardModels();
  const drops = useCasketDrops();
  const boards = useMemo(() => clueBoards(tiers ?? []), [tiers]);
  if (!tiers) return <BoardStatus hasFailed={isError} />;
  return <ClueSteps boards={boards} drops={drops} gear={models?.gear} isReady={!isPending} />;
}
