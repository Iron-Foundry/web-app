import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { entryWhere, searchEntries, type CardEntry } from "@/lib/frenzyCardEntries";
import { EntryIcon } from "../submit/FrenzySubmitEntry";

interface Props {
  entries: CardEntry[];
  pending: boolean;
  onMove: (entry: CardEntry, approve: boolean) => void;
  onCancel: () => void;
}

function entryKey(entry: CardEntry): string {
  return `${entry.tier}:${entry.source}:${entry.name}`;
}

/** Search the card for the item a submission is, then move it there, with or without approval. */
export function FrenzySubmissionMove({ entries, pending, onMove, onCancel }: Props): React.ReactElement {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<CardEntry | null>(null);
  const results = useMemo(() => searchEntries(entries, query), [entries, query]);

  return (
    <div className="space-y-1.5">
      <Input value={query} placeholder="Search the card..." aria-label="Search the card" onChange={(e) => setQuery(e.target.value)} className="h-8 text-xs" />
      {query.trim() !== "" && results.length === 0 && <p className="text-xs text-muted-foreground">Nothing on the card matches.</p>}
      <ul className="space-y-0.5">
        {results.map((entry) => (
          <li key={entryKey(entry)}>
            <button
              type="button"
              onClick={() => setPicked(entry)}
              className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted/40 ${picked && entryKey(picked) === entryKey(entry) ? "bg-muted" : ""}`}
            >
              <EntryIcon entry={entry} />
              <span className="flex-1 truncate">{entry.name}</span>
              <span className="text-xs text-muted-foreground">{entryWhere(entry)}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-1.5">
        <Button size="sm" disabled={!picked || pending} onClick={() => picked && onMove(picked, true)}>Move and approve</Button>
        <Button size="sm" variant="outline" disabled={!picked || pending} onClick={() => picked && onMove(picked, false)}>Move</Button>
        <Button size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  );
}
