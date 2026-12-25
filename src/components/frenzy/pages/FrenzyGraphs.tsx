import { useMemo, useState } from "react";
import { Choices } from "@/components/graph/Choices";
import { DayRows } from "@/components/graph/DayRows";
import { GainsGraph } from "@/components/graph/GainsGraph";
import { raceSpan, type Runner } from "@/components/graph/race";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEventHistory, useTeamHistory } from "@/hooks/useFrenzy";
import { rangeCutoff, recomputeContribution, recomputeSeries, TIME_RANGES, type TimeRange, type TypeFilter } from "@/lib/frenzyCharts";
import type { FrenzyActiveEvent, FrenzyTeamDetail } from "@/types/frenzy";
import { whole } from "../board/cards";
import { BEST_PLAYERS, runnersFrom, teamLines, type PointLine } from "./standings";

const TYPES: [TypeFilter, string][] = [["all", "All"], ["item", "Items"], ["activity", "Activities"], ["milestone", "Milestones"]];

function Drawn({ runners, isDaily, who }: { runners: Runner[]; isDaily: boolean; who?: string }): React.ReactElement {
  const [marked, onMark] = useState<string | null>(null);
  const span = raceSpan(runners);
  if (!span) return <p className="text-muted-foreground">No submission history yet.</p>;
  return isDaily ? <DayRows runners={runners} span={span} format={whole} who={who} /> : <GainsGraph runners={runners} span={span} format={whole} marked={marked} onMark={onMark} />;
}

/** The points of all teams over time or by day, with a range. A press on a team takes it out. */
export function EventGraphs({ event }: { event: FrenzyActiveEvent }): React.ReactElement {
  const { data, isLoading, isError } = useEventHistory();
  const [kind, setKind] = useState<"total" | "days">("total");
  const [range, setRange] = useState<TimeRange>("all");
  const [hidden, setHidden] = useState<string[]>([]);
  const runners = useMemo(() => {
    const start = event.starts_at ? Date.parse(event.starts_at) : null;
    const cut = rangeCutoff(range);
    const lines = (data?.teams ?? []).filter(({ name }) => !hidden.includes(name)).map(({ name, series }): PointLine => ({ name, points: [...(start ? [[start, 0] as [number, number]] : []), ...series.map(({ timestamp, total_points }): [number, number] => [Date.parse(timestamp), total_points])] }));
    return runnersFrom(lines, cut ? Date.parse(cut) : null);
  }, [data, range, hidden, event.starts_at]);
  const toggle = (name: string): void => setHidden(hidden.includes(name) ? hidden.filter((one) => one !== name) : [...hidden, name]);
  return (
    <section className="min-w-0">
      <Choices label="Graph" names={[["total", "Points over time"], ["days", "Points by day"]]} open={kind} onOpen={setKind} />
      <div className="fz-filters">
        <p role="group" aria-label="Range">{TIME_RANGES.map(({ value, label }) => <button key={value} type="button" className="board-choice" aria-pressed={range === value} onClick={() => setRange(value)}>{label}</button>)}</p>
        <p role="group" aria-label="Teams">{data?.teams.map(({ name }) => <button key={name} type="button" className="board-choice" aria-pressed={!hidden.includes(name)} onClick={() => toggle(name)}>{name}</button>)}</p>
      </div>
      {isLoading && <p className="text-muted-foreground">Loading history...</p>}
      {isError && <p className="text-destructive">The history did not load.</p>}
      {data && <Drawn runners={runners} isDaily={kind === "days"} who="Team" />}
    </section>
  );
}

/** The points of a team over time with its best players, by day, and what each player brought in. */
export function TeamGraphs({ detail }: { detail: FrenzyTeamDetail }): React.ReactElement {
  const { data, isLoading, isError } = useTeamHistory(detail.slug);
  const [kind, setKind] = useState<"total" | "players" | "days">("total");
  const [type, setType] = useState<TypeFilter>("all");
  const [player, setPlayer] = useState("all");
  const lines = useMemo(() => teamLines(detail.name, recomputeSeries(data?.series ?? [], type, player), player), [detail.name, data, type, player]);
  const shares = useMemo(() => Object.entries(recomputeContribution(data?.series ?? [], type, player)).filter(([, points]) => points > 0).sort((a, b) => b[1] - a[1]), [data, type, player]);
  const shown = player !== "all" ? lines : kind === "total" ? lines.slice(0, 1) : lines.slice(1);
  const players = detail.participants.length ? detail.participants : Object.keys(data?.player_contribution ?? {});
  return (
    <section className="fz-side-list">
      <div className="min-w-0">
        <Choices label="Graph" names={[["total", "Points over time"], ["players", `Best ${BEST_PLAYERS} players`], ["days", "Points by day"]]} open={kind} onOpen={setKind} />
        <div className="fz-filters">
          <p role="group" aria-label="Type">{TYPES.map(([value, label]) => <button key={value} type="button" className="board-choice" aria-pressed={type === value} onClick={() => setType(value)}>{label}</button>)}</p>
          <Select value={player} onValueChange={setPlayer}>
            <SelectTrigger className="w-48" aria-label="Player"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">All players</SelectItem>{players.map((rsn) => <SelectItem key={rsn} value={rsn}>{rsn}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        {isLoading && <p className="text-muted-foreground">Loading history...</p>}
        {isError && <p className="text-destructive">The history did not load.</p>}
        {data && <Drawn runners={runnersFrom(shown, null)} isDaily={kind === "days"} />}
      </div>
      <div className="min-w-0">
        <h2 className="comp-h2 font-rs-bold">Player contribution</h2>
        <ol className="plain-ten">{shares.map(([rsn, points], i) => <li key={rsn}><span className="font-rs-bold">{i + 1}</span><span className="truncate">{rsn}</span><b className="font-rs-bold font-normal">{whole(points)}</b></li>)}</ol>
      </div>
    </section>
  );
}
