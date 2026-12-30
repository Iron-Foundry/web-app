import { toast } from "sonner";
import { FrenzySubmissionCredit } from "@/components/frenzy/admin/FrenzySubmissionCredit";
import { FrenzySubmissionMove } from "@/components/frenzy/admin/FrenzySubmissionMove";
import { FrenzySubmissionProofs } from "@/components/frenzy/admin/FrenzySubmissionProofs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDeleteSubmission, usePatchSubmission } from "@/hooks/useFrenzySubmissions";
import type { CardEntry } from "@/lib/frenzyCardEntries";
import { claimParts, gameSource, payloadSummary, sourceLabel } from "@/lib/frenzySubmission";
import type { FrenzySubmission } from "@/types/frenzySubmission";

/** The open review step of a submission, with the reason that is typed so far. */
export interface Review { step: "none" | "reject" | "move" | "credit" | "delete"; note: string }
export const NO_REVIEW: Review = { step: "none", note: "" };

interface Props {
  eventId: number;
  sub: FrenzySubmission;
  teamName: string;
  items: CardEntry[];
  review: Review;
  setReview: (review: Review) => void;
}

const timeOf = (iso: string): string => new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

/** One submission with its item image and its review steps: approve, reject with a note, move, credit, delete. */
export function Submission({ eventId, sub, teamName, items, review: { step, note }, setReview }: Props): React.ReactElement {
  const patch = usePatchSubmission();
  const remove = useDeleteSubmission();
  const { name, rest, detail } = claimParts(sub);
  const icon = items.find((one) => one.name === sub.payload.item_name)?.icon;
  const close = (): void => setReview(NO_REVIEW);
  const onError = (reason: Error): void => { toast.error(reason.message); };
  const send = (data: Parameters<typeof patch.mutate>[0]["data"]): void => patch.mutate({ eventId, submissionId: sub.id, data }, { onSuccess: close, onError });
  const toggle = (next: Review["step"]): void => setReview({ step: step === next ? "none" : next, note });
  return (
    <div className="cp-submission" data-status={sub.status}>
      <span className="cp-item">{icon && <img src={icon} alt={name} loading="lazy" />}</span>
      <div className="cp-claim">
        <b>{name}</b><span>{rest.trim()}</span><span>{detail}</span>
        <span><strong>{sub.player_rsn}</strong>, {teamName}</span>
        <span>{sourceLabel(sub.source)}{sub.auto_approved && " (auto)"}{gameSource(sub) && `, game: ${gameSource(sub)}`}, {timeOf(sub.submitted_at)}</span>
        {sub.status !== "pending" && <span className="cp-verdict">{sub.status}{sub.review_notes && `: ${sub.review_notes}`}</span>}
      </div>
      <div className="cp-proof"><span>Proof</span><FrenzySubmissionProofs sub={sub} /></div>
      <div className="cp-acts">
        {sub.status !== "approved" && <Button size="sm" disabled={patch.isPending} onClick={() => send({ status: "approved" })}>Approve</Button>}
        {sub.status !== "rejected" && <Button size="sm" variant="outline" aria-expanded={step === "reject"} onClick={() => toggle("reject")}>Reject</Button>}
        {sub.submission_type === "item" && items.length > 0 && <Button size="sm" variant="ghost" aria-expanded={step === "move"} onClick={() => toggle("move")}>Move</Button>}
        <Button size="sm" variant="ghost" aria-expanded={step === "credit"} onClick={() => toggle("credit")}>Credit</Button>
        <Button size="sm" variant="ghost" className="text-destructive" aria-expanded={step === "delete"} onClick={() => toggle("delete")}>Delete</Button>
      </div>
      {step !== "none" && (
        <div className="cp-step">
          {step === "reject" && <><Input aria-label="Reason" value={note} placeholder={`Why is ${payloadSummary(sub)} rejected?`} onChange={(event) => setReview({ step, note: event.target.value })} /><div className="cp-acts"><Button size="sm" variant="destructive" disabled={!note.trim() || patch.isPending} onClick={() => send({ status: "rejected", review_notes: note.trim() })}>Confirm reject</Button><Button size="sm" variant="ghost" onClick={close}>Cancel</Button></div></>}
          {step === "move" && <FrenzySubmissionMove entries={items} pending={patch.isPending} onCancel={close} onMove={(entry, approve) => send({ status: approve ? "approved" : sub.status, review_notes: sub.review_notes, tier: entry.tier ?? "", source_name: entry.source ?? "", item_name: entry.name })} />}
          {step === "credit" && <FrenzySubmissionCredit eventId={eventId} sub={sub} teamName={teamName} onDone={close} />}
          {step === "delete" && <><p>Delete this submission? Its points go with it.</p><div className="cp-acts"><Button size="sm" variant="destructive" disabled={remove.isPending} onClick={() => remove.mutate({ eventId, submissionId: sub.id }, { onError })}>Delete</Button><Button size="sm" variant="ghost" onClick={close}>Cancel</Button></div></>}
        </div>
      )}
    </div>
  );
}
