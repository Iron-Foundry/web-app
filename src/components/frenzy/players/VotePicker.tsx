import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { pickable } from "@/lib/frenzyVotes";
import type { PlayerView } from "@/lib/frenzyPlayerCards";
import { TeamTag } from "./PlayerTags";

interface Props {
  label: string | null;
  views: PlayerView[];
  voter: string | null;
  mine: string | null;
  busy: boolean;
  error: string | null;
  onVote: (rsn: string) => void;
  onWithdraw: () => void;
  onClose: () => void;
}

/** The player picker of one Community Votes category: a search and the event's players, the voter left out. */
export function VotePicker({ label, views, voter, mine, busy, error, onVote, onWithdraw, onClose }: Props): React.ReactElement {
  const [search, setSearch] = useState("");
  const [choice, setChoice] = useState<string | null>(null);
  const picked = choice ?? mine;
  const byName = new Map(views.map((v) => [v.player.rsn, v]));
  const names = pickable(views.map((v) => v.player.rsn), voter, search);
  const close = (): void => {
    setSearch("");
    setChoice(null);
    onClose();
  };
  return (
    <Dialog open={label !== null} onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-rs-bold text-lg">Vote for {label}</DialogTitle>
          <DialogDescription>You cannot vote for yourself. You can move your vote at any time.</DialogDescription>
        </DialogHeader>
        <Input type="search" placeholder="Search players" value={search} onChange={(e) => setSearch(e.target.value)} />
        <ul className="max-h-64 space-y-0.5 overflow-y-auto">
          {names.map((rsn) => {
            const view = byName.get(rsn);
            return (
              <li key={rsn}>
                <button
                  type="button"
                  aria-pressed={rsn === picked}
                  onClick={() => setChoice(rsn)}
                  className={`flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm ${rsn === picked ? "bg-accent" : "hover:bg-accent"}`}
                >
                  <span className="truncate">{rsn}</span>
                  {view && <TeamTag name={view.teamName} colour={view.colour} />}
                </button>
              </li>
            );
          })}
        </ul>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <DialogFooter>
          {mine && (
            <Button variant="ghost" disabled={busy} onClick={onWithdraw}>
              Remove my vote
            </Button>
          )}
          <Button disabled={busy || !picked || picked === mine} onClick={() => picked && onVote(picked)}>
            Vote
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
