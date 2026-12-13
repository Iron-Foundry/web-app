import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFrenzySignupList } from "@/hooks/useFrenzyDraft";
import { useCreditSubmission } from "@/hooks/useFrenzySubmissions";
import { isCredited, teammates } from "@/lib/frenzyCredit";
import type { FrenzySignupOut } from "@/types/frenzy";
import type { FrenzySubmission } from "@/types/frenzySubmission";

interface Props {
  eventId: number;
  sub: FrenzySubmission;
  teamName: string;
  onDone: () => void;
}

function MateButton({ mate, picked, current, onPick }: { mate: FrenzySignupOut; picked: boolean; current: boolean; onPick: () => void }): React.ReactElement {
  return (
    <li>
      <button type="button" onClick={onPick} className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted/40 ${picked ? "bg-muted" : ""}`}>
        <span className="flex-1 truncate">
          {mate.rsn} {mate.discord_username && <span className="text-xs text-muted-foreground">@{mate.discord_username}</span>}
        </span>
        {current && <span className="text-xs text-muted-foreground">Current player</span>}
      </button>
    </li>
  );
}

/** Search the submission's team, then credit the submission to the teammate picked. */
export function FrenzySubmissionCredit({ eventId, sub, teamName, onDone }: Props): React.ReactElement {
  const signups = useFrenzySignupList(eventId);
  const credit = useCreditSubmission();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<FrenzySignupOut | null>(null);
  const mates = useMemo(() => teammates(signups.data?.items ?? [], sub.team_id, query), [signups.data, sub.team_id, query]);
  const canCredit = picked !== null && !isCredited(picked, sub.player_rsn) && !credit.isPending;

  function save(): void {
    if (!picked) return;
    credit.mutate(
      { eventId, submissionId: sub.id, signupId: picked.id },
      { onSuccess: onDone, onError: (err: Error) => { toast.error(err.message); } },
    );
  }

  return (
    <div className="space-y-1.5">
      <Input value={query} placeholder={`Search ${teamName}...`} aria-label="Search the team" onChange={(e) => setQuery(e.target.value)} className="h-8 text-xs" />
      {signups.isLoading && <p className="text-xs text-muted-foreground">Loading...</p>}
      {signups.isError && <p className="text-xs text-destructive">The signups did not load.</p>}
      {signups.data && mates.length === 0 && <p className="text-xs text-muted-foreground">No signup on {teamName} matches.</p>}
      <ul className="space-y-0.5">
        {mates.map((mate) => (
          <MateButton key={mate.id} mate={mate} picked={picked?.id === mate.id} current={isCredited(mate, sub.player_rsn)} onPick={() => setPicked(mate)} />
        ))}
      </ul>
      <div className="flex flex-wrap gap-1.5">
        <Button size="sm" disabled={!canCredit} onClick={save}>{picked ? `Credit to ${picked.rsn}` : "Credit"}</Button>
        <Button size="sm" variant="ghost" onClick={onDone}>Cancel</Button>
      </div>
    </div>
  );
}
