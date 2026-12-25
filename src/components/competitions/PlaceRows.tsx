import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { PlayerName, RankGem } from "@/components/leaderboards/PlayerName";
import { useOwnRsns } from "@/hooks/useOwnRsns";
import { fmtCompetitionLabel, fmtGained, VARIANT_LABELS } from "@/lib/competitions";
import { cn } from "@/lib/utils";
import type { Standing, Standings } from "./standings";

interface PlaceRowsProps {
  standings: Standings;
  /** All rows with a gain. The last shown row needs the one after it for the gap. */
  rows: Standing[];
  shown: number;
  hasModes: boolean;
  marked: string | null;
  onMark: (name: string | null) => void;
}

const withoutUnit = (text: string): string => text.replace(/ xp$/, "");
const modesOf = (row: Standing, { metrics, format }: Standings): string => metrics.map((metric) => `${VARIANT_LABELS[metric] ?? fmtCompetitionLabel(metric)} ${format(row.modes[metric] ?? 0)}`).join(", ");

function Lead({ gap, metric }: { gap: number; metric: string }): React.ReactElement {
  const text = gap === 0 ? "-" : `${gap > 0 ? "+" : "-"}${fmtGained(Math.abs(gap), metric)}`;
  return <small className={gap > 0 ? "text-mk-red" : gap < 0 ? "text-mk-green" : undefined}>{text} against you</small>;
}

function Arrow({ isUp }: { isUp: boolean }): React.ReactElement {
  return <svg viewBox="0 0 10 8" aria-hidden="true" className="gap-arrow"><path d={isUp ? "M5 0L10 8H0Z" : "M5 8L0 0H10Z"} /></svg>;
}

/** The one gap between two rows: green for the row under it, red for the row over it. */
function GapBetween({ upper, lower, format }: { upper: Standing; lower: Standing; format: (value: number) => string }): React.ReactElement {
  const gap = upper.gained - lower.gained;
  return (
    <span className="gap-between" title={gap ? `${format(gap)} between ${upper.name} and ${lower.name}` : "Shared placement"}>
      {gap ? <><span className="text-mk-green"><Arrow isUp /></span>{format(gap)}<span className="text-mk-red"><Arrow isUp={false} /></span></> : <span className="gap-shared text-mk-yellow" role="img" aria-label="Shared placement">~</span>}
    </span>
  );
}

function TeamName({ row, isOpen, onToggle }: { row: Standing; isOpen: boolean; onToggle: () => void }): React.ReactElement {
  return (
    <button type="button" aria-expanded={isOpen} onClick={onToggle} className="flex min-w-0 items-center gap-2 text-left hover:text-primary">
      <span className="truncate">{row.name}</span><ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground", isOpen && "rotate-180")} />
    </button>
  );
}

/** The standings: place, name, start and end, gain, and the gap on the line between two rows. A team opens to its members. */
export function PlaceRows({ standings, rows, shown, hasModes, marked, onMark }: PlaceRowsProps): React.ReactElement {
  const ownRsns = useOwnRsns();
  const [openTeam, setOpenTeam] = useState<string | null>(null);
  const { isTeam, metrics } = standings;
  const figure = (value: number): string => withoutUnit(standings.format(value));
  const own = isTeam ? undefined : rows.find(({ name }) => ownRsns.has(name.toLowerCase()));

  const player = (name: string): React.ReactElement => <PlayerName name={name} ownRsns={ownRsns} className="truncate" />;
  const line = (row: Standing, name: React.ReactNode): React.ReactElement => (
    <>
      <span className="place font-rs-bold">{row.place}</span>
      <span className="who">{name}{row.rank && <RankGem rank={row.rank} />}</span>
      <span className="range">{row.range && <><span>{figure(row.range[0])}</span><i aria-label="to">→</i><span>{figure(row.range[1])}</span></>}</span>
      <b className="gain font-rs-bold font-normal">+{figure(row.gained)}</b>
      {hasModes && <small className="text-muted-foreground">{modesOf(row, standings)}</small>}
      {own && own !== row && <Lead gap={row.gained - own.gained} metric={metrics[0] ?? ""} />}
    </>
  );

  return (
    <ol className="places is-between">
      {rows.slice(0, shown).map((row, i) => (
        <li key={row.name} data-place={row.place} className={cn(marked === row.name && "is-marked")} onPointerEnter={() => onMark(row.name)} onPointerLeave={() => onMark(null)}>
          {line(row, row.members ? <TeamName row={row} isOpen={openTeam === row.name} onToggle={() => setOpenTeam(openTeam === row.name ? null : row.name)} /> : player(row.name))}
          {openTeam === row.name && row.members && <ol className="places is-members">{row.members.map((member) => <li key={member.name}>{line(member, player(member.name))}</li>)}</ol>}
          {rows[i + 1] && <GapBetween upper={row} lower={rows[i + 1]!} format={figure} />}
        </li>
      ))}
    </ol>
  );
}
