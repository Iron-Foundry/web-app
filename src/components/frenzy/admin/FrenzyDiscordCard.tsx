import { useEffect, useRef, useState } from "react";
import { Hash, Loader2, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { FrenzyDiscordAction } from "@/api/frenzyDiscord";
import { useFrenzyDiscordStatus, useQueueFrenzyDiscord, useRefreshDiscordStatus } from "@/hooks/useFrenzyDiscord";

// Discord rate limits make a large setup take minutes. The bot reports after each team.
const POLL_MS = 3000;
const MAX_POLLS = 100;

interface Props {
  eventId: number;
}

/** Create, re-sync and tear down the event's Discord categories, roles and channels. */
export function FrenzyDiscordCard({ eventId }: Props): React.ReactElement {
  const { data: status } = useFrenzyDiscordStatus(eventId);
  const queue = useQueueFrenzyDiscord(eventId);
  const refresh = useRefreshDiscordStatus(eventId);
  const [waitingFor, setWaitingFor] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const provisioned = status?.provisioned ?? false;
  const complete = provisioned && (status?.provisioned_team_count ?? 0) >= (status?.team_count ?? 0);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    const settled = waitingFor === true ? complete : !provisioned;
    if (waitingFor !== null && settled) {
      if (timer.current) clearTimeout(timer.current);
      setWaitingFor(null);
    }
  }, [complete, provisioned, waitingFor]);

  function pollUntilSettled(attempt = 0): void {
    if (attempt >= MAX_POLLS) {
      setWaitingFor(null);
      setError("The bot has not finished. Reload the page to see its progress.");
      return;
    }
    timer.current = setTimeout(() => {
      refresh();
      pollUntilSettled(attempt + 1);
    }, POLL_MS);
  }

  function run(action: FrenzyDiscordAction, expected: boolean | null): void {
    setError(null);
    queue.mutate(action, { onError: (e) => setError(e.message) });
    if (expected !== null) {
      setWaitingFor(expected);
      pollUntilSettled();
    }
  }

  const busy = queue.isPending || waitingFor !== null;
  const teamCount = status?.team_count ?? 0;

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold flex-1">Discord Channels</p>
          <Badge variant={provisioned ? "default" : "outline"}>{provisioned ? "Set up" : "Not set up"}</Badge>
        </div>
        {status && (
          <p className="text-xs text-muted-foreground">
            {status.provisioned_team_count} of {teamCount} teams have channels
          </p>
        )}
        {!provisioned && teamCount === 0 && <p className="text-xs text-amber-500">Draw the teams first.</p>}

        <div className="flex flex-wrap items-center gap-2">
          {provisioned ? (
            <>
              <Button size="sm" variant="outline" disabled={busy} onClick={() => run("sync", null)} className="gap-1.5">
                <Hash className="h-3.5 w-3.5" />
                Re-sync
              </Button>
              <Button
                size="sm"
                variant="destructive"
                disabled={busy}
                onClick={() => {
                  if (confirm("Delete the frenzy categories, all team channels and all team roles? Rosters on the site stay.")) {
                    run("teardown", false);
                  }
                }}
                className="gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Tear Down
              </Button>
            </>
          ) : (
            <Button size="sm" disabled={busy || teamCount === 0} onClick={() => run("setup", true)} className="gap-1.5">
              <Hash className="h-3.5 w-3.5" />
              Create Channels
            </Button>
          )}
          {waitingFor !== null && (
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Waiting for the bot...
            </span>
          )}
        </div>

        {error && <p className="text-xs text-destructive">{error}</p>}
      </CardContent>
    </Card>
  );
}
