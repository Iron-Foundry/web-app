import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { entryWhere, searchEntries, type CardEntry } from "@/lib/frenzyCardEntries";
import { EntryIcon } from "./FrenzySubmitEntry";
import { FrenzySubmitForm } from "./FrenzySubmitForm";

interface Props {
  eventId: number;
  entries: CardEntry[];
}

function entryKey(entry: CardEntry): string {
  return `${entry.kind}:${entry.tier}:${entry.source}:${entry.name}`;
}

/** Search the card by name, pick an entry, add proof and send it. */
export function FrenzySubmitPanel({ eventId, entries }: Props): React.ReactElement {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<CardEntry | null>(null);
  const results = useMemo(() => searchEntries(entries, query), [entries, query]);

  function done(): void {
    setPicked(null);
    setQuery("");
  }

  return (
    <section className="min-w-0 rounded-xl border bg-card p-5 space-y-4">
      <h2 className="font-rs-bold text-xl">Submit a drop</h2>
      <Input value={query} placeholder="Search the card..." aria-label="Search the card" onChange={(e) => setQuery(e.target.value)} />
      {query.trim() !== "" && results.length === 0 && <p className="text-sm text-muted-foreground">Nothing on the card matches.</p>}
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
      {picked && <FrenzySubmitForm key={entryKey(picked)} eventId={eventId} entry={picked} onDone={done} />}
    </section>
  );
}
