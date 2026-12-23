import { useCallback, useMemo, useRef, useState } from "react";
import type { LeaderboardModels } from "@/api/reference";
import { FilterToolbar } from "@/components/leaderboards/FilterToolbar";
import { ALL_WOM_RANKS, GEM_RANK_HEX, WOM_RANK_HEX } from "@/lib/leaderboardRanks";
import { passesRanking, standingPlayers, type RankedMember, type RankingFilter } from "@/lib/leaderboards/ranking";
import { wantsReducedMotion } from "@/lib/reducedMotion";
import type { RankingStats } from "@/types/leaderboard";
import { MountainStage } from "./MountainStage";
import { PlayerPanel } from "./PlayerPanel";
import { PlayerTable } from "./PlayerTable";
import { RankOverlap } from "./RankOverlap";
import { RankStrip } from "./RankStrip";

const NO_FILTER: RankingFilter = { rank: null, wom: null, search: "" };

interface RankingBoardProps {
  players: RankedMember[];
  stats: RankingStats | undefined;
  models: LeaderboardModels | undefined;
  isReady: boolean;
}

function countBy(players: RankedMember[], keyOf: (player: RankedMember) => string | null): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const player of players) {
    const key = keyOf(player);
    if (key) counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

/** The mountain of all ranked players, the raised player beside it, the two rank spreads and the table. */
export function RankingBoard({ players, stats, models, isReady }: RankingBoardProps): React.ReactElement {
  const top = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState(NO_FILTER);
  const [standing, setStanding] = useState([0]);
  const gems = useMemo(() => countBy(players, ({ gem }) => gem), [players]);
  const womRanks = useMemo(() => countBy(players, ({ rank }) => rank), [players]);
  const found = useMemo(() => players.flatMap((player, i) => (passesRanking(player, filter) ? [i] : [])), [players, filter]);

  const refilter = (change: Partial<RankingFilter>): void => {
    const next = { ...filter, ...change };
    setFilter(next);
    setStanding(standingPlayers(players, next));
  };
  const raise = useCallback((index: number) => setStanding([index]), []);
  const raiseFromTable = (index: number): void => {
    raise(index);
    top.current?.scrollIntoView({ behavior: wantsReducedMotion() ? "auto" : "smooth", block: "start" });
  };
  const chosen = standing.length === 1 ? standing[0]! : -1;

  return (
    <>
      <FilterToolbar
        search={text} placeholder="Search player..." rank={filter.rank} rankCounts={gems}
        onSearchChange={(next) => { setText(next); refilter({ search: next.trim().toLowerCase() }); }}
        onRankChange={(rank) => refilter({ rank })}
      />
      <div ref={top} className="ranking-top">
        <MountainStage players={players} gear={models?.gear} isReady={isReady} standing={standing} filter={filter} onPick={raise} />
        <PlayerPanel players={players} chosen={chosen} matches={found.length} models={models} />
      </div>
      <section className="ranking-spread">
        <RankStrip title="Clan rank" order={Object.keys(GEM_RANK_HEX)} colors={GEM_RANK_HEX} counts={gems} total={players.length} active={filter.rank} onChange={(rank) => refilter({ rank })} />
        <RankStrip title="WOM rank" order={ALL_WOM_RANKS} colors={WOM_RANK_HEX} counts={womRanks} total={players.length} active={filter.wom} onChange={(wom) => refilter({ wom })} />
      </section>
      {stats && <RankOverlap stats={stats} />}
      <PlayerTable key={JSON.stringify(filter)} players={players} found={found} chosen={chosen} onPick={raiseFromTable} />
    </>
  );
}
