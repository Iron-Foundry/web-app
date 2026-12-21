import { Button } from "@/components/ui/button";
import { barShare } from "@/lib/frenzyVotes";
import type { PlayerView } from "@/lib/frenzyPlayerCards";
import type { VoteCount } from "@/types/frenzyVotes";
import { PlayerDuel } from "./PlayerHead";
import { TeamTag } from "./PlayerTags";

/** What the reader may do in a category: vote as a signup, log in, or nothing as a non-player. */
export type VoterState =
  | { kind: "voter"; mine: string | null; onVote: () => void }
  | { kind: "visitor"; onLogin: () => void }
  | { kind: "member" };

interface Props {
  label: string;
  counts: VoteCount[];
  viewOf: (rsn: string) => PlayerView | undefined;
  voter: VoterState;
}

function VoteLine({ voter }: { voter: VoterState }): React.ReactElement {
  if (voter.kind === "visitor") {
    return (
      <Button size="sm" variant="outline" className="w-full" onClick={voter.onLogin}>
        Log in to vote
      </Button>
    );
  }
  if (voter.kind === "member") {
    return <p className="text-sm text-muted-foreground">Only the event's players can vote</p>;
  }
  return (
    <div className="flex items-center justify-between gap-2">
      {voter.mine ? (
        <span className="min-w-0 truncate text-sm">
          Your vote: <span className="font-medium">{voter.mine}</span>
        </span>
      ) : (
        <span className="text-sm text-muted-foreground">You have not voted</span>
      )}
      <Button size="sm" variant={voter.mine ? "outline" : "default"} onClick={voter.onVote}>
        {voter.mine ? "Change" : "Vote"}
      </Button>
    </div>
  );
}

/** One Community Votes category: its leader's duel, the runners-up and the reader's vote line. */
export function VoteAwardCard({ label, counts, viewOf, voter }: Props): React.ReactElement {
  const [leader, ...rest] = counts;
  const view = leader ? viewOf(leader.rsn) : undefined;
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="border-b bg-muted/30">
        {view ? <PlayerDuel view={view} kind="head" size="h-40" /> : <div className="h-40" />}
      </div>
      <div className="space-y-3 p-4">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
        {leader ? (
          <div className="flex items-end justify-between gap-2">
            <div className="min-w-0 space-y-0.5">
              <p className="font-rs-bold text-xl truncate">{leader.rsn}</p>
              {view && <TeamTag name={view.teamName} colour={view.colour} />}
            </div>
            <p className="text-right">
              <span className="font-rs-bold text-2xl text-mark tabular-nums">{leader.votes}</span>
              <span className="block text-xs text-muted-foreground">votes</span>
            </p>
          </div>
        ) : (
          <p className="font-rs-bold text-xl text-muted-foreground">No votes yet</p>
        )}
        <ul className="space-y-2">
          {rest.slice(0, 4).map((c) => (
            <li key={c.rsn} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="min-w-0 truncate">{c.rsn}</span>
                <span className="tabular-nums text-muted-foreground">{c.votes}</span>
              </div>
              <div className="h-1 rounded-full bg-muted">
                <div className="h-1 rounded-full bg-mark" style={{ width: `${barShare(c.votes, leader?.votes ?? 0)}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <VoteLine voter={voter} />
      </div>
    </div>
  );
}
