import { useState } from "react";
import { Choices } from "@/components/graph/Choices";
import { GainsGraph } from "@/components/graph/GainsGraph";
import { PlacementsGraph } from "@/components/graph/PlacementsGraph";
import { ArenaStage } from "@/components/leaderboards/arena/ArenaStage";
import type { TabDescriptor } from "@/lib/competitions";
import type { Competition } from "@/types/competitions";
import { PlaceRows } from "./PlaceRows";
import { TeamGraph } from "./TeamGraph";
import { useBoard, type BoardState } from "./useBoard";

const FIRST = 20;
const LINES = 5;

type GraphKey = "places" | "gains" | "members";
const GRAPH_NAMES: Record<GraphKey, string> = { places: "Placements", gains: "Gains", members: "Team members" };

/** The graphs a competition has: one for teams, two for players, and none before the first history. */
function graphsOf({ standings, rows, span }: BoardState): GraphKey[] {
  if (standings.isTeam) return rows.length ? ["members"] : [];
  return span ? ["gains", "places"] : [];
}

function OpenGraph({ graph, board }: { graph: GraphKey; board: BoardState }): React.ReactElement | null {
  const { standings, rows, runners, span, marked, onMark } = board;
  if (graph === "members") return <TeamGraph standings={{ ...standings, rows }} />;
  if (!span) return null;
  const props = { span, format: standings.format, marked, onMark };
  return graph === "places" ? <PlacementsGraph runners={runners} {...props} /> : <GainsGraph runners={runners.slice(0, LINES)} {...props} />;
}

function Graphs({ board }: { board: BoardState }): React.ReactElement | null {
  const [picked, setPicked] = useState<GraphKey>("gains");
  const graphs = graphsOf(board);
  const open = graphs.includes(picked) ? picked : graphs[0];
  if (!open) return null;
  return <section className="min-w-0"><Choices label="Graph" names={graphs.map((key) => [key, GRAPH_NAMES[key]])} open={open} onOpen={setPicked} /><OpenGraph graph={open} board={board} /></section>;
}

function emptyText({ status }: Competition, { hasFailed, isLoading }: BoardState["standings"]): string {
  if (hasFailed) return "Failed to load data. Try again shortly.";
  if (isLoading) return "Loading...";
  return status === "upcoming" ? "Competition hasn't started yet." : "No gains yet.";
}

function StandingsColumn({ comp, board }: { comp: Competition; board: BoardState }): React.ReactElement {
  const [hasModes, setModes] = useState(false);
  const [showsAll, setAll] = useState(false);
  const { standings, rows, marked, onMark } = board;
  if (!rows.length) return <p className="text-muted-foreground">{emptyText(comp, standings)}</p>;
  const one = standings.isTeam ? "team" : "player";
  return (
    <div className="min-w-0">
      <div className="rows-head">
        <h2 className="font-rs-bold">{rows.length} {rows.length === 1 ? one : `${one}s`}</h2>
        {standings.metrics.length > 1 && <button type="button" className="board-choice" aria-pressed={hasModes} onClick={() => setModes(!hasModes)}>Modes</button>}
      </div>
      <PlaceRows standings={standings} rows={rows} shown={showsAll ? rows.length : FIRST} hasModes={hasModes} marked={marked} onMark={onMark} />
      {rows.length > FIRST && <button type="button" aria-expanded={showsAll} className="mt-4 text-primary hover:underline" onClick={() => setAll(!showsAll)}>{showsAll ? `Show the first ${FIRST}` : `Show all ${rows.length}`}</button>}
    </div>
  );
}

/** The podium and the graphs on the left, and all standings in one column beside both. */
export function CompetitionBoard({ comp, tab }: { comp: Competition; tab: TabDescriptor }): React.ReactElement {
  const board = useBoard(comp, tab);
  return (
    <section className="once-stage">
      <div className="once-left"><ArenaStage cast={board.cast} still={board.still} /><Graphs board={board} /></div>
      <StandingsColumn comp={comp} board={board} />
    </section>
  );
}
