import { createContext, useContext } from "react";
import { Button } from "@/components/ui/button";
import type { CardEntry } from "@/lib/frenzyCardEntries";

/** Opens the submit dialog for an entry. Null where the viewer cannot submit, so no button shows. */
export const SubmitEntryContext = createContext<((entry: CardEntry) => void) | null>(null);

/** The Submit button on a card row, shown on the viewer's own team page only. */
export function SubmitEntryButton({ entry }: { entry: CardEntry }): React.ReactElement | null {
  const open = useContext(SubmitEntryContext);
  if (!open) return null;
  return (
    <Button type="button" variant="ghost" size="sm" className="h-7 text-xs" onClick={() => open(entry)}>
      Submit
    </Button>
  );
}

/** An entry's item image, or an empty square for an entry with none. */
export function EntryIcon({ entry, className = "h-6 w-6" }: { entry: CardEntry; className?: string }): React.ReactElement {
  if (entry.icon) return <img src={entry.icon} alt={entry.name} className={`${className} object-contain shrink-0 frenzy-item-glow`} />;
  return <span className={`${className} shrink-0 rounded-md bg-muted`} />;
}
