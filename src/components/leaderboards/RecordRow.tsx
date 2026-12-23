import { barShare, type BoardKind } from "@/lib/leaderboards/boardKinds";
import { isNamed, isSearched, type BoardEntry, type PlacedEntry } from "@/lib/leaderboards/boards";
import { GEM_ICON } from "@/lib/rankGems";
import { cn } from "@/lib/utils";
import { PlayerName, RankGem } from "./PlayerName";

/** The last step of the bar colour, from yellow to dark red. */
const COLDEST = 9;

interface RecordRowProps extends PlacedEntry {
  index: number;
  best: number;
  kind: BoardKind;
  search: string;
  ownRsns: Set<string>;
}

function TeamNames({ entry, search, ownRsns }: { entry: BoardEntry; search: string; ownRsns: Set<string> }): React.ReactElement {
  return (
    <span className="board-team">
      {entry.members?.map(({ name, rank }) => (
        <span key={name} className={cn(isNamed(name, search) && "text-primary")}>
          {rank && GEM_ICON[rank] && <RankGem rank={rank} />}
          <PlayerName name={name} ownRsns={ownRsns} />
        </span>
      ))}
      {entry.missing ? <span className="text-muted-foreground">+{entry.missing} not recorded</span> : null}
    </span>
  );
}

/** One record: its place, who holds it, and the value over a bar as long as its share of the best one. */
export function RecordRow({ entry, place, index, best, kind, search, ownRsns }: RecordRowProps): React.ReactElement {
  const style = { "--n": Math.min(index, COLDEST), "--share": barShare(kind, entry.value, best) } as React.CSSProperties;
  return (
    <li className={cn(entry.members && "is-team", isSearched(entry, search) && "is-found")} style={style}>
      <span className="text-muted-foreground">{place}</span>
      {entry.members ? <TeamNames entry={entry} search={search} ownRsns={ownRsns} /> : (
        <>
          <PlayerName name={entry.name} ownRsns={ownRsns} className="truncate" />
          <RankGem rank={entry.rank} />
        </>
      )}
      <b className="font-rs-bold font-normal">{kind.format(entry.value)}</b>
    </li>
  );
}
