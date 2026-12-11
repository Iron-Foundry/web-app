import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { entryWhere, type CardEntry } from "@/lib/frenzyCardEntries";
import { EntryIcon } from "./FrenzySubmitEntry";
import { FrenzySubmitForm } from "./FrenzySubmitForm";

interface Props {
  eventId: number;
  teamName: string;
  entry: CardEntry | null;
  onClose: () => void;
}

/** Submit one card entry, opened from its Submit button on the team page. */
export function FrenzySubmitDialog({ eventId, teamName, entry, onClose }: Props): React.ReactElement {
  return (
    <Dialog open={entry !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        {entry && (
          <>
            <DialogHeader>
              <DialogTitle>Submit {entry.name}</DialogTitle>
              <DialogDescription>For {teamName}. Staff review it before it counts.</DialogDescription>
            </DialogHeader>
            <div className="flex items-center gap-3 rounded-md bg-muted/40 p-3">
              <EntryIcon entry={entry} className="h-10 w-10" />
              <div>
                <p className="font-medium">{entry.name}</p>
                <p className="text-sm text-muted-foreground">{entryWhere(entry)}</p>
              </div>
            </div>
            <FrenzySubmitForm key={`${entry.kind}:${entry.tier}:${entry.source}:${entry.name}`} eventId={eventId} entry={entry} onDone={onClose} />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
