import { useMemo, useState } from "react";
import { BoardFacts } from "@/components/leaderboards/BoardFacts";
import { FilterToolbar } from "@/components/leaderboards/FilterToolbar";
import { TopRecords } from "@/components/leaderboards/TopRecords";
import { CLUES } from "@/lib/leaderboards/boardKinds";
import { isSearched, passesRank, rankCounts } from "@/lib/leaderboards/boards";
import { dropsOfBoard, type CasketDrop, type ClueBoard } from "@/lib/leaderboards/clues";
import { playerOutfit, type GearModels } from "@/lib/leaderboards/outfits";
import { CasketDrops } from "./CasketDrops";
import { StepsStage } from "./StepsStage";

interface ClueStepsProps {
  /** From Beginner to Master, with All clues last. */
  boards: ClueBoard[];
  drops: Record<string, CasketDrop[]>;
  gear: GearModels | undefined;
  isReady: boolean;
}

/** The step a search asks for: the tier with that name, else a tier that player is on, first the open one. */
function searchedStep(boards: ClueBoard[], open: number, rank: string | null, search: string): number {
  if (!search) return open;
  const tier = boards.findIndex(({ name }) => name.toLowerCase() === search);
  if (tier >= 0) return tier;
  const holds = (index: number): boolean => boards[index]?.entries.some((entry) => passesRank(entry, rank) && isSearched(entry, search)) ?? false;
  return [open, ...boards.map((_, i) => i).reverse()].find(holds) ?? open;
}

/** The clue tiers as casket steps, with the records and the drops of the raised step under them. */
export function ClueSteps({ boards, drops, gear, isReady }: ClueStepsProps): React.ReactElement {
  const [rank, setRank] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [chosen, setChosen] = useState(boards.length - 1);
  const passed = useMemo(() => boards.map((board) => ({ ...board, entries: board.entries.filter((entry) => passesRank(entry, rank)) })), [boards, rank]);
  const leaders = useMemo(
    () => (isReady ? passed.map(({ entries: [first] }) => (first ? { name: first.name, score: first.value, model: playerOutfit(gear, first) } : null)) : null),
    [passed, gear, isReady],
  );
  const counts = useMemo(() => rankCounts(boards.at(-1)?.entries ?? []), [boards]);
  const search = text.trim().toLowerCase();
  const board = passed[chosen] ?? passed.at(-1);
  if (!board) return <p className="text-muted-foreground">No records yet.</p>;

  return (
    <>
      <FilterToolbar
        search={text} placeholder="Search tier or player..." rank={rank} rankCounts={counts}
        onSearchChange={(next) => { setText(next); setChosen((open) => searchedStep(boards, open, rank, next.trim().toLowerCase())); }}
        onRankChange={(next) => { setRank(next); setChosen((open) => searchedStep(boards, open, next, search)); }}
      />
      <StepsStage boards={boards} chosen={chosen} leaders={leaders} onPick={setChosen} />
      <nav className="clue-names" aria-label="Tier">
        {boards.map(({ key, name }, i) => (
          <button key={key} type="button" className="board-choice" aria-pressed={i === chosen} onClick={() => setChosen(i)}>{name}</button>
        ))}
      </nav>
      <section className="clue-tier" aria-live="polite">
        <div>
          <h2 className="font-rs-bold">{board.name}</h2>
          <BoardFacts facts={CLUES.facts(board.entries)} />
          <CasketDrops drops={dropsOfBoard(board, drops)} />
        </div>
        <TopRecords title={board.name} line="" entries={board.entries} kind={CLUES} search={search} />
      </section>
    </>
  );
}
