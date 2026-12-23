import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { FilterToolbar } from "@/components/leaderboards/FilterToolbar";
import { BoardFacts } from "@/components/leaderboards/BoardFacts";
import { TopRecords } from "@/components/leaderboards/TopRecords";
import type { BoardKind } from "@/lib/leaderboards/boardKinds";
import { allEntries, boardOfSearched, entriesOf, isOnShelf, openMode, rankCounts, type Board, type BoardMode } from "@/lib/leaderboards/boards";
import { arenaCast, type GearModels } from "@/lib/leaderboards/outfits";
import { wantsReducedMotion } from "@/lib/reducedMotion";
import { ArenaStage } from "./ArenaStage";
import { BoardShelves } from "./BoardShelves";
import { ModeChoices, modeWords } from "./ModeChoices";

interface BoardArenaProps {
  boards: Board[];
  kind: BoardKind;
  /** What one board is about: "boss" or "activity". */
  noun: string;
  gear: GearModels | undefined;
  /** The models are known, or the lookup failed. */
  isReady: boolean;
}

/** One board on the basalt arena with its first ten records, and all other boards on shelves under it. */
export function BoardArena({ boards, kind, noun, gear, isReady }: BoardArenaProps): React.ReactElement {
  const top = useRef<HTMLElement>(null);
  const [rank, setRank] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [picks, setPicks] = useState(new Map<string, BoardMode>());
  const [chosen, setChosen] = useState<string | null>(null);
  const search = text.trim().toLowerCase();

  const board = boards.find(({ key }) => key === chosen) ?? boards[0];
  const counts = useMemo(() => rankCounts(allEntries(boards)), [boards]);
  const shelved = boards.filter((other) => isOnShelf(other, { rank, search }));
  const modeOf = (other: Board): BoardMode => openMode(other, picks.get(other.key), rank);
  const mode = board && modeOf(board);
  const entries = useMemo(() => (mode ? entriesOf(mode, rank) : []), [mode, rank]);
  const cast = useMemo(() => (isReady && board ? arenaCast(board, entries, gear) : null), [isReady, board, entries, gear]);

  const pickMode = (key: string, next: BoardMode): void => setPicks((old) => new Map(old).set(key, next));
  /* A full player name moves the arena to a board that player is on. */
  const follow = (next: { rank: string | null; search: string }): void => {
    const found = board && boardOfSearched(boards, board.key, picks, next);
    if (!found) return;
    setChosen(found.board.key);
    pickMode(found.board.key, found.mode);
  };
  const step = (by: number): void => {
    const at = shelved.findIndex(({ key }) => key === board?.key);
    const next = shelved[(Math.max(at, by > 0 ? -1 : 0) + by + shelved.length) % shelved.length];
    if (next) setChosen(next.key);
  };

  if (!board || !mode) return <p className="text-muted-foreground">No records yet.</p>;
  const line = [board.shelf, ...modeWords(mode)].join(" · ");
  return (
    <>
      <FilterToolbar
        search={text} placeholder={`Search ${noun} or player...`} rank={rank} rankCounts={counts}
        onSearchChange={(next) => { setText(next); follow({ rank, search: next.trim().toLowerCase() }); }}
        onRankChange={(next) => { setRank(next); follow({ rank: next, search }); }}
      />
      <section ref={top} className="arena">
        <div className="arena-grid">
          <div className="arena-who">
            <p className="text-muted-foreground">{line}</p>
            <h2 className="font-rs-bold">{board.name}</h2>
            <BoardFacts facts={kind.facts(entries)} />
            <ModeChoices modes={board.modes} open={mode} onChoose={(next) => pickMode(board.key, next)} />
          </div>
          <ArenaStage cast={cast} still={board.still} />
          <TopRecords title={board.name} line={line} entries={entries} kind={kind} search={search} />
        </div>
        <div className="arena-arrows">
          <button type="button" aria-label={`Previous ${noun}`} onClick={() => step(-1)}><ArrowLeft className="h-6 w-6" /></button>
          <button type="button" aria-label={`Next ${noun}`} onClick={() => step(1)}><ArrowRight className="h-6 w-6" /></button>
        </div>
      </section>
      <BoardShelves
        boards={shelved} openKey={board.key} kind={kind} modeOf={modeOf} rank={rank}
        onOpen={({ key }) => {
          setChosen(key);
          top.current?.scrollIntoView({ behavior: wantsReducedMotion() ? "auto" : "smooth", block: "start" });
        }}
      />
      {shelved.length === 0 && <p className="mt-8 text-muted-foreground">No records match this filter.</p>}
    </>
  );
}
