import { dayLabel, type StatRow } from "@/lib/frenzyPlayerStats";
import type { PlayerStats } from "@/types/frenzyPlayerCards";

interface ListProps {
  rows: StatRow[];
  index: number;
  marked: boolean;
}

/** One player's column of the stat rows; the best cell is gold only when `marked`. */
export function PlayerStatList({ rows, index, marked }: ListProps): React.ReactElement {
  return (
    <dl className="divide-y divide-border text-xs">
      {rows.map((row) => {
        const cell = row.cells[index] ?? { value: "-" };
        const best = marked && row.best === index;
        return (
          <div key={row.label} className="flex justify-between gap-3 py-1">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className={`text-right tabular-nums ${best ? "font-rs-bold text-mark" : ""}`}>
              {cell.value}
              {cell.note && <span className="text-muted-foreground"> {cell.note}</span>}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

const WIDTH = 640;
const HEIGHT = 120;

/** One player's points as a bar a day, scaled to their best day. */
export function PointsDayChart({ stats, colour }: { stats: PlayerStats; colour: string }): React.ReactElement {
  const days = stats.days;
  const top = Math.max(1, ...days.map((d) => d.points));
  const group = WIDTH / Math.max(1, days.length);
  const bar = group - 8;
  return (
    <div className="space-y-1">
      <p className="text-sm font-medium">Points per day</p>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width="100%" role="img" aria-label="Points per day" className="text-muted-foreground">
        {days.map((d, i) => {
          const h = ((HEIGHT - 24) * d.points) / top;
          return (
            <rect key={d.day} x={i * group + 4} y={HEIGHT - 16 - h} width={Math.max(bar - 1, 1)} height={h} fill={colour}>
              <title>{`${dayLabel(d.day)}: ${d.points.toLocaleString()}`}</title>
            </rect>
          );
        })}
        {days.map((d, i) => (
          <text key={d.day} x={i * group + group / 2} y={HEIGHT - 2} textAnchor="middle" fontSize="10" fill="currentColor">
            {dayLabel(d.day).slice(0, 6)}
          </text>
        ))}
      </svg>
    </div>
  );
}
