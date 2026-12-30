import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { apiFetch } from "@/api/client";
import { Button } from "@/components/ui/button";
import { queryKeys } from "@/lib/queryKeys";

interface Status { last_run_at: string | null; player_count: number; last_error: string | null; is_running: boolean }
interface Run { status: Status | null; error: string | null; start: () => Promise<void> }

const POLL_MS = 3000;
const messageOf = (reason: unknown): string => (reason instanceof Error ? reason.message : "The request failed.");

/** The state of the ranking run. While a run is in progress it is read again after each answer, and its end refreshes the players. */
function useRankingRun(): Run {
  const client = useQueryClient();
  const [status, setStatus] = useState<Status | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => apiFetch<Status>("/ranking/status").then((next) => { setStatus(next); setError(null); }, (reason: unknown) => setError(messageOf(reason))), []);
  useEffect(() => void load(), [load]);
  const isRunning = status?.is_running ?? false;
  useEffect(() => {
    if (!isRunning) return;
    let timer: ReturnType<typeof setTimeout>;
    let isStopped = false;
    const wait = (): void => { timer = setTimeout(() => void load().then(() => { if (!isStopped) wait(); }), POLL_MS); };
    wait();
    return () => {
      isStopped = true;
      clearTimeout(timer);
      void client.invalidateQueries({ queryKey: queryKeys.ranking.stats() });
      void client.invalidateQueries({ queryKey: queryKeys.ranking.resultsAll() });
    };
  }, [isRunning, load, client]);
  async function start(): Promise<void> {
    try {
      await apiFetch("/ranking/run", { method: "POST" });
      await load();
    } catch (reason) { setError(messageOf(reason)); }
  }
  return { status, error, start };
}

/** The title, the last run, and the button that starts a run. */
export function RankingHead(): React.ReactElement {
  const { status, error, start } = useRankingRun();
  const failure = error ?? (status?.is_running ? null : status?.last_error);
  return (
    <div className="cp-head">
      <div>
        <h1>Ranking</h1>
        <p>{status?.player_count ?? "-"} players ranked. Last run: {status?.last_run_at ? new Date(status.last_run_at).toLocaleString() : "Never"}</p>
        {failure && <p className="text-destructive">Error: {failure}</p>}
      </div>
      <Button variant="outline" onClick={() => void start()} disabled={status?.is_running}><RefreshCw aria-hidden="true" />{status?.is_running ? "Running..." : "Run Now"}</Button>
    </div>
  );
}
