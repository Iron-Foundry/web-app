import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useOwnRsns } from "@/hooks/useOwnRsns";
import type { BoardKind } from "@/lib/leaderboards/boardKinds";
import { placeOf, TOP, topRows, type BoardEntry } from "@/lib/leaderboards/boards";
import { RecordRow } from "./RecordRow";

interface TopRecordsProps {
  title: string;
  /** What the board holds, for the dialog with all records. */
  line: string;
  entries: BoardEntry[];
  kind: BoardKind;
  search: string;
}

/** The first ten records of a board, and all of them in a dialog. */
export function TopRecords({ title, line, entries, kind, search }: TopRecordsProps): React.ReactElement {
  const ownRsns = useOwnRsns();
  const [isOpen, setOpen] = useState(false);
  const best = entries[0]?.value ?? 0;
  const shared = { best, kind, search, ownRsns };
  return (
    <div className="board-top">
      <ol key={`${title} ${line}`}>
        {topRows(entries, search, kind.isTime).map((row, i) => <RecordRow key={i} {...row} {...shared} index={i} />)}
      </ol>
      {entries.length === 0 && <p className="text-muted-foreground">No records match this filter.</p>}
      {entries.length > TOP && (
        <button type="button" className="mt-3 text-muted-foreground hover:text-foreground" onClick={() => setOpen(true)}>
          View all {entries.length} records
        </button>
      )}
      <Dialog open={isOpen} onOpenChange={setOpen}>
        <DialogContent className="board-dialog">
          <DialogTitle className="font-rs-bold text-4xl font-normal leading-none">{title}</DialogTitle>
          <DialogDescription>{[line, `${entries.length} records`].filter(Boolean).join(" · ")}</DialogDescription>
          <ol className="board-all">
            {entries.map((entry, i) => <RecordRow key={i} entry={entry} place={placeOf(entries, i, kind.isTime)} {...shared} index={i} />)}
          </ol>
        </DialogContent>
      </Dialog>
    </div>
  );
}
