import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useSaveDraft } from "@/hooks/useDiscordEvents";
import { problemOf, previewOf, type EventDraft } from "./eventDraft";
import { EventFields } from "./EventFields";
import { EventSheet } from "./EventSheet";

export interface EventFormProps {
  draft: EventDraft;
  setDraft: (draft: EventDraft | null) => void;
  /** The name readers see as the host of a new event. */
  host: string | null;
  canUpload: boolean;
  isWide: boolean;
}

/** The fields of a Discord event beside the event they make. Without room for both, a switch shows one of them. */
export function EventForm({ draft, setDraft, host, canUpload, isWide }: EventFormProps): React.ReactElement {
  const [isPreview, setPreview] = useState(false);
  const { mutate: save, isPending } = useSaveDraft(() => setDraft(null));
  const now = new Date();
  const problem = problemOf(draft, now);
  return (
    <div className={`ef-form ${isPreview ? "shows-preview" : ""}`}>
      <div className="ef-switch" role="group" aria-label="Form">
        <button type="button" className="board-choice" aria-pressed={!isPreview} onClick={() => setPreview(false)}>Edit</button>
        <button type="button" className="board-choice" aria-pressed={isPreview} onClick={() => setPreview(true)}>Preview</button>
      </div>
      <div className="ef-panes">
        <div className="ef-edit"><EventFields draft={draft} set={setDraft} canUpload={canUpload} isWide={isWide} /></div>
        <div className="ef-preview" inert><EventSheet event={previewOf(draft, host, now)} now={now} canEdit={false} isWide={isWide} /></div>
      </div>
      <div className="ef-save">
        <Button type="button" disabled={Boolean(problem) || isPending} onClick={() => save(draft)}>{isPending ? "Saving..." : draft.event ? "Save event" : "Create event"}</Button>
        <Button type="button" variant="ghost" disabled={isPending} onClick={() => setDraft(null)}>Close</Button>
        {problem && <p>{problem}</p>}
      </div>
    </div>
  );
}
