import { useState } from "react";
import { toast } from "sonner";
import { AttachmentUploader } from "@/components/feedback/AttachmentUploader";
import type { FeedbackAttachment } from "@/components/feedback/feedbackTypes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateMySubmission, useMySubmissions } from "@/hooks/useMySubmissions";
import { entryBody, type CardEntry } from "@/lib/frenzyCardEntries";
import { similarSubmissions, similarWarning } from "@/lib/frenzySimilarSubmissions";

interface Props {
  eventId: number;
  entry: CardEntry;
  onDone: () => void;
}

function NumberField({ id, label, value, onChange, placeholder }: {
  id: string; label: string; value: string; onChange: (v: string) => void; placeholder?: string;
}): React.ReactElement {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type="number" min={0} inputMode="numeric" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

/** Amount, kill count and proof images for one card entry, sent for the player's own team. */
export function FrenzySubmitForm({ eventId, entry, onDone }: Props): React.ReactElement {
  const create = useCreateMySubmission(eventId);
  const mine = useMySubmissions(eventId, true);
  const isItem = entry.kind === "item";
  const [amount, setAmount] = useState(isItem ? "1" : "");
  const [killCount, setKillCount] = useState("");
  const [proofs, setProofs] = useState<FeedbackAttachment[]>([]);
  const ready = proofs.length > 0 && amount.trim() !== "" && Number(amount) >= (isItem ? 1 : 0);

  function send(): void {
    const similar = isItem ? similarSubmissions(mine.data ?? [], entry.name) : [];
    if (similar.length > 0 && !confirm(similarWarning(similar))) return;
    const kc =killCount.trim() === "" ? null : Number(killCount);
    create.mutate(entryBody(entry, Number(amount), kc, proofs.map((p) => p.id)), {
      onSuccess: (sub) => {
        toast.success(sub.status === "approved" ? `${entry.name} counts now.` : `${entry.name} waits for staff review.`);
        onDone();
      },
      onError: (err) => toast.error(err.message),
    });
  }

  return (
    <div className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField id="frenzy-submit-amount" label={isItem ? "Quantity" : `Value (${entry.unit ?? "count"})`} value={amount} onChange={setAmount} />
        {isItem && <NumberField id="frenzy-submit-kc" label="Kill count" value={killCount} onChange={setKillCount} placeholder="Optional" />}
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">Proof</p>
        <AttachmentUploader attachments={proofs} onChange={setProofs} disabled={create.isPending} />
      </div>
      <div className="flex justify-end">
        <Button type="button" onClick={send} disabled={!ready || create.isPending}>
          Submit for review
        </Button>
      </div>
    </div>
  );
}
