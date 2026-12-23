import { useMemo } from "react";
import { createRoute } from "@tanstack/react-router";
import { leaderboardsRoute } from "@/routes/leaderboards";
import { BoardStatus } from "@/components/leaderboards/BoardStatus";
import { LogsBoard } from "@/components/leaderboards/LogsBoard";
import { useClogLeaderboard } from "@/hooks/useLeaderboards";
import { useLeaderboardModels } from "@/hooks/useReference";
import { entriesFrom } from "@/lib/leaderboards/entries";

export const leaderboardsClogRoute = createRoute({
  getParentRoute: () => leaderboardsRoute,
  path: "clog",
  component: ClogLeaderboardTab,
});

function ClogLeaderboardTab(): React.ReactElement {
  const { data: logs, isError } = useClogLeaderboard();
  const { data: models, isPending } = useLeaderboardModels();
  const entries = useMemo(() => entriesFrom(logs ?? [], ({ slots }) => slots), [logs]);
  const max = useMemo(() => Math.max(0, ...(logs ?? []).map(({ slots_max }) => slots_max)), [logs]);
  if (!logs) return <BoardStatus hasFailed={isError} />;
  return <LogsBoard entries={entries} max={max} gear={models?.gear} isReady={!isPending} />;
}
