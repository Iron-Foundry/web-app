import { useState, type ReactNode } from "react";
import { VirtualLines } from "@/components/lists/VirtualLines";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export interface Entry {
  id: string;
  /** The state it is in, one of the groups. */
  group: string;
  title: string;
  /** A short mark in front of the title, such as a ticket number. */
  mark?: string;
  meta?: ReactNode;
}

interface Props {
  entries: Entry[];
  groups: { value: string; label: string }[];
  /** All of one entry, without its title. */
  whole: (id: string) => ReactNode;
  openId?: string | null;
  /** Opens an entry on its own page in a narrow window. Without it, an entry opens in a dialog there. */
  onLeave?: (id: string) => void;
}

const WIDE = "(min-width: 64rem)";

const State = ({ entry, groups }: { entry: Entry; groups: Props["groups"] }): React.ReactElement => <span className={`ar-state is-${entry.group}`}>{groups.find(({ value }) => value === entry.group)?.label}</span>;
const Name = ({ entry: { mark, title } }: { entry: Entry }): React.ReactElement => <>{mark && <span className="ar-mark">{mark}</span>}{title}</>;

function Lines({ entries, groups, readId, onOpen }: { entries: Entry[]; groups: Props["groups"]; readId: string; onOpen: (id: string) => void }): React.ReactElement {
  return (
    <div className="ar-lines">
      <VirtualLines items={entries} keyOf={(entry) => entry.id} size={37} openKey={readId}>
        {(entry) => (
          <div className={`vl-line${entry.meta ? "" : " is-pair"}`} data-open={entry.id === readId || undefined}>
            <button type="button" className="font-rs-bold" aria-current={entry.id === readId || undefined} title={entry.title} onClick={() => onOpen(entry.id)}><Name entry={entry} /></button>
            {entry.meta}
            <State entry={entry} groups={groups} />
          </div>
        )}
      </VirtualLines>
    </div>
  );
}

/** All entries as lines at the left, and the open one whole at the right. A narrow window opens it on its own page or in a dialog. */
export function Listing({ entries, groups, whole, openId = null, onLeave }: Props): React.ReactElement {
  const [id, setId] = useState(openId);
  const [inDialog, setInDialog] = useState(false);
  const read = entries.find((entry) => entry.id === id) ?? entries[0]!;
  const open = (next: string): void => {
    const isBeside = matchMedia(WIDE).matches;
    if (!isBeside && onLeave) return onLeave(next);
    setId(next);
    setInDialog(!isBeside);
  };
  const facts = <p className="fb-meta"><State entry={read} groups={groups} />{read.meta}</p>;
  return (
    <>
      <div className="fb-reader" data-detail={openId !== null || undefined}>
        <Lines entries={entries} groups={groups} readId={read.id} onOpen={open} />
        <article key={read.id} className="fb-page"><h2 className="font-rs-bold"><Name entry={read} /></h2>{facts}{whole(read.id)}</article>
      </div>
      <Dialog open={inDialog} onOpenChange={setInDialog}>
        <DialogContent className="fb-dialog ar sm:max-w-2xl" aria-describedby={undefined}>
          <DialogHeader><DialogTitle className="font-rs-bold text-2xl"><Name entry={read} /></DialogTitle></DialogHeader>
          {facts}
          {whole(read.id)}
        </DialogContent>
      </Dialog>
    </>
  );
}
