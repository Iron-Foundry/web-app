import { useMemo, useState } from "react";
import { raceSpan, runnersOf, type Runner } from "@/components/graph/race";
import type { ArenaCast } from "@/components/leaderboards/stage/arenaCast";
import { useLeaderboardModels } from "@/hooks/useReference";
import type { TabDescriptor } from "@/lib/competitions";
import type { BoardEntry } from "@/lib/leaderboards/boards";
import { arenaCast } from "@/lib/leaderboards/outfits";
import type { Competition } from "@/types/competitions";
import { metricArt } from "./metricArt";
import { metricsOf, useSeries, useStandings, type Standing, type Standings } from "./standings";

const IN_GRAPH = 10;
const ON_PODIUM = 3;
const CREW = 5;

/** A team stands on its pillar with its best five members. */
function crewEntry({ name, rank, gained, members }: Standing): BoardEntry {
  const entry: BoardEntry = { name, rank, value: gained };
  return members ? { ...entry, members: members.slice(0, CREW).map((member) => ({ name: member.name, rank: member.rank })) } : entry;
}

export interface BoardState {
  standings: Standings;
  /** The players or teams with a gain. The page never shows the others. */
  rows: Standing[];
  cast: ArenaCast | null;
  still: string | null;
  /** The best ten with a known history, and the time it spans. */
  runners: Runner[];
  span: [number, number] | null;
  marked: string | null;
  onMark: (name: string | null) => void;
}

/** What all parts of a competition board share. */
export function useBoard(comp: Competition, tab: TabDescriptor): BoardState {
  const standings = useStandings(comp, tab);
  const series = useSeries(comp, tab);
  const [marked, onMark] = useState<string | null>(null);
  const { data: models, isPending } = useLeaderboardModels();
  const metric = metricsOf(tab).at(-1)!;
  const art = useMemo(() => metricArt(metric, models), [metric, models]);
  const rows = useMemo(() => standings.rows.filter(({ gained }) => gained > 0), [standings.rows]);
  const cast = useMemo(() => {
    if (isPending || standings.isLoading) return null;
    return arenaCast({ key: metric, name: tab.label, shelf: "", modes: [], ...art }, rows.slice(0, ON_PODIUM).map(crewEntry), models?.gear);
  }, [isPending, standings.isLoading, rows, art, models, metric, tab.label]);
  const runners = useMemo(() => (standings.isTeam ? [] : runnersOf(rows.slice(0, IN_GRAPH), series).filter(({ points }) => points.length > 1)), [rows, series, standings.isTeam]);
  const span = useMemo(() => raceSpan(runners), [runners]);
  return { standings, rows, cast, still: art.still, runners, span, marked, onMark };
}
