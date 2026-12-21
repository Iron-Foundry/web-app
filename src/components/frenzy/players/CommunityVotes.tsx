import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCastVote, useCommunityVotes, useWithdrawVote } from "@/hooks/useCommunityVotes";
import { countsOf, VOTE_CATEGORIES } from "@/lib/frenzyVotes";
import type { PlayerView } from "@/lib/frenzyPlayerCards";
import type { VoteCategory } from "@/types/frenzyVotes";
import { VoteAwardCard, type VoterState } from "./VoteAwardCard";
import { VotePicker } from "./VotePicker";

/** The Community Votes section of the Players page (bench round 11, V1 Award cards). */
export function CommunityVotes({ views }: { views: PlayerView[] }): React.ReactElement | null {
  const { user, login } = useAuth();
  const { data, error } = useCommunityVotes();
  const cast = useCastVote();
  const withdraw = useWithdrawVote();
  const [open, setOpen] = useState<VoteCategory | null>(null);
  if (error) return <p className="text-sm text-destructive">The Community Votes did not load.</p>;
  if (!data) return null;

  const byRsn = new Map(views.map((v) => [v.player.rsn.toLowerCase(), v]));
  const viewOf = (rsn: string): PlayerView | undefined => byRsn.get(rsn.toLowerCase());
  const stateOf = (category: VoteCategory): VoterState => {
    if (!user) return { kind: "visitor", onLogin: login };
    if (!data.voter_rsn) return { kind: "member" };
    return { kind: "voter", mine: data.mine[category] ?? null, onVote: () => setOpen(category) };
  };
  const label = VOTE_CATEGORIES.find((c) => c.key === open)?.label ?? null;
  const done = { onSuccess: () => setOpen(null) };
  const failed = cast.error ?? withdraw.error;

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="font-rs-bold text-2xl text-primary">Community Votes</h2>
        <p className="text-sm text-muted-foreground">Vote for the players of the event in each category.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {VOTE_CATEGORIES.map((c) => (
          <VoteAwardCard key={c.key} label={c.label} counts={countsOf(data, c.key)} viewOf={viewOf} voter={stateOf(c.key)} />
        ))}
      </div>
      <VotePicker
        key={open ?? "closed"}
        label={label}
        views={views}
        voter={data.voter_rsn}
        mine={open ? (data.mine[open] ?? null) : null}
        busy={cast.isPending || withdraw.isPending}
        error={failed ? failed.message : null}
        onVote={(rsn) => open && cast.mutate({ category: open, rsn }, done)}
        onWithdraw={() => open && withdraw.mutate(open, done)}
        onClose={() => setOpen(null)}
      />
    </section>
  );
}
