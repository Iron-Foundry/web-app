import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  type MergeMode,
  type TemplateNames,
  mergeMultipliers,
  parseMultipliers,
  unmatchedNames,
} from "@/lib/frenzyMultiplierImport";
import type { FrenzyMultiplier } from "@/types/frenzyTemplate";
import { Upload } from "lucide-react";
import { MultiplierImportStep } from "./MultiplierImportStep";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  current: FrenzyMultiplier[];
  names: TemplateNames;
  onImport: (multipliers: FrenzyMultiplier[]) => void;
}

interface Review {
  items: FrenzyMultiplier[];
  kept: boolean[];
  index: number;
}

export function MultiplierImportDialog({ open, onOpenChange, current, names, onImport }: Props): React.ReactElement {
  const [text, setText] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const parsed = text.trim() ? parseMultipliers(text) : null;
  const kept = review ? review.items.filter((_, i) => review.kept[i]) : [];

  function close(): void {
    setText("");
    setReview(null);
    onOpenChange(false);
  }

  function decide(keep: boolean): void {
    if (!review) return;
    const next = [...review.kept];
    next[review.index] = keep;
    setReview({ ...review, kept: next, index: review.index + 1 });
  }

  function keepRest(): void {
    if (!review) return;
    const next = review.kept.map((k, i) => (i >= review.index ? true : k));
    setReview({ ...review, kept: next, index: review.items.length });
  }

  function edit(mult: FrenzyMultiplier): void {
    if (!review) return;
    const items = [...review.items];
    items[review.index] = mult;
    setReview({ ...review, items });
  }

  function apply(mode: MergeMode): void {
    onImport(mergeMultipliers(current, kept, mode));
    toast.success(`Imported ${kept.length} multipliers. Save the template to keep them.`);
    close();
  }

  const step = review && review.index < review.items.length ? review.index : null;
  return (
    <Dialog open={open} onOpenChange={(o) => (o ? onOpenChange(true) : close())}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Import multipliers</DialogTitle>
          <DialogDescription>
            A JSON list of multipliers, an object with a "multipliers" list, or a whole template.
          </DialogDescription>
        </DialogHeader>
        {!review && (
          <div className="space-y-3">
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={12}
              className="field-sizing-fixed h-64 resize-none overflow-y-auto font-mono text-xs"
            />
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => void e.target.files?.[0]?.text().then(setText)}
            />
            {parsed && !parsed.ok && <p className="text-sm text-destructive">{parsed.error}</p>}
            {parsed?.ok && (
              <p className="text-sm text-muted-foreground">
                {parsed.multipliers.length} multipliers found. {unmatchedNames(parsed.multipliers, names).length} names match nothing on this template.
              </p>
            )}
            <div className="flex justify-between gap-2">
              <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                <Upload className="h-4 w-4 mr-2" />
                Upload File
              </Button>
              <Button
                size="sm"
                disabled={!parsed?.ok}
                onClick={() => parsed?.ok && setReview({ items: parsed.multipliers, kept: parsed.multipliers.map(() => false), index: 0 })}
              >
                Review
              </Button>
            </div>
          </div>
        )}
        {review && step !== null && (
          <MultiplierImportStep
            key={step}
            mult={review.items[step]!}
            index={step}
            total={review.items.length}
            names={names}
            onChange={edit}
            onBack={() => setReview({ ...review, index: step - 1 })}
            onDecide={decide}
            onKeepRest={keepRest}
          />
        )}
        {review && step === null && (
          <div className="space-y-3">
            <p className="text-sm">
              {kept.length} of {review.items.length} kept. {unmatchedNames(kept, names).length} names still match nothing on this template.
            </p>
            <div className="flex justify-between gap-2">
              <Button variant="outline" size="sm" onClick={() => setReview({ ...review, index: review.items.length - 1 })}>
                Back
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={kept.length === 0} onClick={() => apply("add")}>
                  Add to {current.length}
                </Button>
                <Button size="sm" disabled={kept.length === 0} onClick={() => apply("replace")}>
                  Replace All
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
