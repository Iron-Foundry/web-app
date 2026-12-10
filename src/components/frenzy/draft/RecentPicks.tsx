import { Panel } from "@/components/members/Panel";
import type { RecentPick } from "@/lib/frenzyDraft";
import { cn } from "@/lib/utils";

/** The newest picks first, each with the captain who made it; the pick that just landed flashes. */
export function RecentPicks({ picks, freshPick = null }: { picks: RecentPick[]; freshPick?: number | null }): React.ReactElement {
  return (
    <Panel title="Recent picks">
      {picks.length === 0 ? (
        <p className="text-sm text-muted-foreground">No picks yet.</p>
      ) : (
        <ol className="divide-y divide-border text-sm">
          {picks.map((p) => (
            <li key={p.pick} className={cn("grid grid-cols-avatar-row gap-2 py-1.5", p.pick === freshPick && "draft-flash draft-enter")}>
              <span className="text-xs tabular-nums text-muted-foreground">{p.pick}</span>
              <p className="min-w-0 truncate">
                {p.captain} took <b className="text-foreground">{p.rsn}</b>
                <span className="block text-xs text-muted-foreground">Round {p.round}</span>
              </p>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}
