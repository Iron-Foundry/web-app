import { useState } from "react";
import { toast } from "sonner";
import { ArrowRightLeft, Check, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ImageLightbox } from "@/components/ui/image-lightbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDeleteSubmission, usePatchSubmission } from "@/hooks/useFrenzySubmissions";
import { assetUrl } from "@/lib/assetUrl";
import type { CardEntry } from "@/lib/frenzyCardEntries";
import { gameSource, payloadSummary, sourceLabel } from "@/lib/frenzySubmission";
import { STATUS_COLORS } from "@/lib/frenzySubmissionStatus";
import type { FrenzySubmission } from "@/types/frenzySubmission";
import { FrenzySubmissionMove } from "./FrenzySubmissionMove";

const COLUMNS = 9;

interface Props {
  eventId: number;
  sub: FrenzySubmission;
  teamName: string;
  entries: CardEntry[];
}

function Proofs({ sub }: { sub: FrenzySubmission }): React.ReactElement {
  const [open, setOpen] = useState<string | null>(null);
  if (sub.proof_urls.length === 0) return <span className="text-xs text-muted-foreground">None</span>;
  const alt = `Proof for ${payloadSummary(sub)}`;
  return (
    <div className="flex flex-wrap gap-1">
      {sub.proof_urls.map((url) => (
        <button key={url} type="button" onClick={() => setOpen(assetUrl(url))} aria-label={`Open ${alt}`}>
          <img src={`${assetUrl(url)}?w=128`} alt={alt} loading="lazy" className="h-10 w-10 rounded border object-cover hover:border-primary transition-colors" />
        </button>
      ))}
      {open && <ImageLightbox src={open} alt={alt} onClose={() => setOpen(null)} />}
    </div>
  );
}

/** One staff table row: approve, reject with a note, move an item to another card item, delete after a confirm. */
export function FrenzySubmissionRow({ eventId, sub, teamName, entries }: Props): React.ReactElement {
  const patch = usePatchSubmission();
  const remove = useDeleteSubmission();
  const [step, setStep] = useState<"none" | "rejecting" | "deleting" | "moving">("none");
  const [note, setNote] = useState("");
  const onError = (err: Error): void => { toast.error(err.message); };
  const canMove = sub.submission_type === "item" && entries.length > 0;

  function review(status: "approved" | "rejected"): void {
    const data = status === "rejected" ? { status, review_notes: note.trim() } : { status };
    patch.mutate({ eventId, submissionId: sub.id, data }, { onSuccess: () => setStep("none"), onError });
  }

  function move(entry: CardEntry, approve: boolean): void {
    const data = {
      status: approve ? "approved" : sub.status,
      review_notes: sub.review_notes,
      tier: entry.tier ?? "",
      source_name: entry.source ?? "",
      item_name: entry.name,
    };
    patch.mutate({ eventId, submissionId: sub.id, data }, { onSuccess: () => setStep("none"), onError });
  }

  return (
    <>
      <tr className="border-b last:border-0 hover:bg-muted/20">
        <td className="px-3 py-2 font-medium">{sub.player_rsn}</td>
        <td className="px-3 py-2 text-muted-foreground">{teamName}</td>
        <td className="px-3 py-2 capitalize">{sub.submission_type}</td>
        <td className="px-3 py-2 text-muted-foreground max-w-xs truncate">{payloadSummary(sub)}</td>
        <td className="px-3 py-2">
          <span className="text-xs text-muted-foreground">
            {sourceLabel(sub.source)}
            {sub.auto_approved && <span className="ml-1 text-green-600">(auto)</span>}
          </span>
          {gameSource(sub) && <span className="block text-xs text-muted-foreground">Game: {gameSource(sub)}</span>}
        </td>
        <td className="px-3 py-2"><Proofs sub={sub} /></td>
        <td className="px-3 py-2">
          <Badge variant="outline" className={`text-xs capitalize ${STATUS_COLORS[sub.status]}`}>{sub.status}</Badge>
          {sub.review_notes && <p className="mt-1 max-w-48 text-xs text-muted-foreground">{sub.review_notes}</p>}
        </td>
        <td className="px-3 py-2 text-muted-foreground text-xs whitespace-nowrap">
          {new Date(sub.submitted_at).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
        </td>
        <td className="px-3 py-2">
          <div className="flex items-center justify-end gap-1">
            {sub.status !== "approved" && (
              <Button size="icon" variant="ghost" className="h-7 w-7 text-green-600 hover:text-green-700" onClick={() => review("approved")} disabled={patch.isPending} title="Approve">
                <Check className="h-4 w-4" />
              </Button>
            )}
            {sub.status !== "rejected" && (
              <Button size="icon" variant="ghost" className="h-7 w-7 text-red-500 hover:text-red-600" onClick={() => setStep("rejecting")} title="Reject">
                <X className="h-4 w-4" />
              </Button>
            )}
            {canMove && (
              <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-foreground" onClick={() => setStep("moving")} title="Move to another card item">
                <ArrowRightLeft className="h-4 w-4" />
              </Button>
            )}
            <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => setStep("deleting")} title="Delete">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </td>
      </tr>
      {step === "rejecting" && (
        <tr className="border-b">
          <td colSpan={COLUMNS} className="p-2">
            <div className="flex flex-wrap gap-1.5">
              <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder={`Why is ${payloadSummary(sub)} rejected?`} className="h-8 text-xs flex-1 min-w-40" />
              <Button size="sm" variant="destructive" disabled={!note.trim() || patch.isPending} onClick={() => review("rejected")}>Confirm reject</Button>
              <Button size="sm" variant="ghost" onClick={() => setStep("none")}>Cancel</Button>
            </div>
          </td>
        </tr>
      )}
      {step === "moving" && (
        <tr className="border-b">
          <td colSpan={COLUMNS} className="p-2">
            <FrenzySubmissionMove entries={entries} pending={patch.isPending} onMove={move} onCancel={() => setStep("none")} />
          </td>
        </tr>
      )}
      {step === "deleting" && (
        <tr className="border-b">
          <td colSpan={COLUMNS} className="p-2">
            <div className="flex flex-wrap items-center gap-1.5 rounded-md bg-destructive/10 px-2 py-1.5 text-sm">
              <span className="flex-1">Delete this submission? Its points go with it.</span>
              <Button size="sm" variant="destructive" disabled={remove.isPending} onClick={() => remove.mutate({ eventId, submissionId: sub.id }, { onError })}>Delete</Button>
              <Button size="sm" variant="ghost" onClick={() => setStep("none")}>Cancel</Button>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
