import { useRef } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useFirstRowsHeight } from "@/hooks/useFirstRowsHeight";
import { useMySubmissions, useWithdrawMySubmission } from "@/hooks/useMySubmissions";
import type { CardEntry } from "@/lib/frenzyCardEntries";
import { claimParts } from "@/lib/frenzySubmission";
import { STATUS_COLORS, STATUS_WORDS } from "@/lib/frenzySubmissionStatus";
import type { MySubmission } from "@/types/frenzySubmission";
import { EntryIcon } from "./FrenzySubmitEntry";

const VISIBLE_ROWS = 4;

interface Props {
  eventId: number;
  entries: CardEntry[];
}

function SubmissionRow({ sub, eventId, entry }: { sub: MySubmission; eventId: number; entry: CardEntry | undefined }): React.ReactElement {
  const withdraw = useWithdrawMySubmission(eventId);
  const claim = claimParts(sub);
  const when = new Date(sub.submitted_at).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  return (
    <li className="flex items-start gap-3 py-2.5">
      {entry ? <EntryIcon entry={entry} /> : <span className="h-6 w-6 shrink-0 rounded-md bg-muted" />}
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="truncate text-sm">
          <b className="text-foreground">{claim.name}</b>
          {claim.rest}
        </p>
        <p className="text-xs text-muted-foreground">{claim.detail} · {when}</p>
        {sub.review_notes && <p className="text-xs text-red-500">Staff: {sub.review_notes}</p>}
      </div>
      <div className="flex flex-col items-end gap-1">
        <span className="text-xs">{STATUS_WORDS[sub.status]}</span>
        <Badge variant="outline" className={`text-xs capitalize ${STATUS_COLORS[sub.status]}`}>{sub.status}</Badge>
        {sub.status === "pending" && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs text-muted-foreground"
            disabled={withdraw.isPending}
            onClick={() => withdraw.mutate(sub.id, { onError: (err) => toast.error(err.message) })}
          >
            Withdraw
          </Button>
        )}
      </div>
    </li>
  );
}

/** The player's own submissions with their status and the staff note. */
export function FrenzyMySubmissions({ eventId, entries }: Props): React.ReactElement {
  const { data, isLoading, isError } = useMySubmissions(eventId, true);
  const list = useRef<HTMLUListElement>(null);
  const maxHeight = useFirstRowsHeight(list, VISIBLE_ROWS, data?.length ?? 0);
  const pending = data?.filter((s) => s.status === "pending").length ?? 0;
  const find = (sub: MySubmission): CardEntry | undefined =>
    entries.find((e) => e.kind === sub.submission_type && e.name === claimParts(sub).name);
  return (
    <section className="min-w-0 rounded-xl border bg-card p-5">
      <h2 className="font-rs-bold text-xl">
        Your submissions{" "}
        {pending > 0 && <span className="text-sm font-normal text-muted-foreground">{pending} held for review</span>}
      </h2>
      {isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
      {isError && <p className="text-sm text-destructive">Your submissions did not load.</p>}
      {data && data.length === 0 && <p className="text-sm text-muted-foreground">You have not submitted anything yet.</p>}
      <ul ref={list} className="relative divide-y divide-border overflow-y-auto" style={{ maxHeight }}>
        {data?.map((sub) => <SubmissionRow key={sub.id} sub={sub} eventId={eventId} entry={find(sub)} />)}
      </ul>
    </section>
  );
}
