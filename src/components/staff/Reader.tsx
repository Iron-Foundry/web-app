import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ScrollBox } from "@/components/lists/ScrollBox";
import { useFold } from "@/components/lists/useFold";
import { VirtualLines } from "@/components/lists/VirtualLines";
import type { Entry } from "@/components/members/Listing";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { sortEntries, type BriefEntry, type Groups, type Sort } from "./sortEntries";

/** The least height of the list and the reader in px. */
const LEAST = 416;
const WIDE = "(min-width: 64rem)";

interface Props {
  entries: BriefEntry[];
  /** The names of the three columns. A press sorts by one. */
  heads: [string, string, string];
  groups: Groups;
  /** All of one entry, without its title. */
  whole: (id: string) => ReactNode;
}

/** A dense list at the left and the open entry at the right, both as tall as the window allows. On a narrow window an entry opens in a dialog. */
export function Reader({ entries: given, heads, groups, whole }: Props): React.ReactElement {
  const [sort, setSort] = useState<Sort | null>(null);
  const entries = sortEntries(given, groups, sort);
  const place = useRef<HTMLDivElement>(null);
  const fold = useFold(place, LEAST);
  const [id, setId] = useState<string | null>(null);
  const [inDialog, setInDialog] = useState(false);
  const read = entries.find((entry) => entry.id === id) ?? entries[0]!;
  const stateOf = (entry: Entry): React.ReactElement => <span className={`ar-state is-${entry.group}`}>{groups.find(({ value }) => value === entry.group)?.label}</span>;
  const nameOf = (entry: Entry): React.ReactElement => <>{entry.mark && <span className="ar-mark">{entry.mark}</span>}{entry.title}</>;
  const open = (next: string): void => {
    setId(next);
    setInDialog(!matchMedia(WIDE).matches);
  };
  const head = <p className="vl-heads">{heads.map((label, by) => <button key={label} type="button" aria-pressed={sort?.by === by} onClick={() => setSort({ by, isUp: sort?.by === by ? !sort.isUp : true })}>{label}{sort?.by === by && (sort.isUp ? " ↑" : " ↓")}</button>)}</p>;
  return (
    <>
      <div ref={place} className="fb-reader sf-reader" style={{ "--fold": fold && `${fold}px` } as CSSProperties}>
        <div className="vl-fill">
          <VirtualLines items={entries} keyOf={(entry) => entry.id} size={37} head={head} openKey={id}>
            {(entry) => <div className="vl-line" data-open={entry === read || undefined}><button type="button" className="font-rs-bold" aria-current={entry === read || undefined} onClick={() => open(entry.id)}>{nameOf(entry)}</button><span>{entry.brief}</span>{stateOf(entry)}</div>}
          </VirtualLines>
        </div>
        <article key={read.id} className="fb-page vl-fill"><ScrollBox><div className="sf-page"><h2 className="font-rs-bold">{nameOf(read)}</h2><p className="fb-meta">{stateOf(read)}{read.meta}</p>{whole(read.id)}</div></ScrollBox></article>
      </div>
      <Dialog open={inDialog} onOpenChange={setInDialog}>
        <DialogContent className="fb-dialog ar sf sm:max-w-2xl" aria-describedby={undefined}><DialogHeader><DialogTitle className="font-rs-bold text-2xl">{nameOf(read)}</DialogTitle></DialogHeader><p className="fb-meta">{stateOf(read)}{read.meta}</p>{whole(read.id)}</DialogContent>
      </Dialog>
    </>
  );
}
