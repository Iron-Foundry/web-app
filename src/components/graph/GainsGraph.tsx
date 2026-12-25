import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { gainAt } from "./race";
import { dayName, daysOf, moment, placeTone, short, spreadLabels, useWidth, valueTicks, type GraphProps } from "./scales";

const NARROW = 640;
const TOP = 34;
const FOOT = 34;
const LABEL_GAP = 21;
const STEPS = 60;

/** The gains over time. The lines are lava for the first three and rock for the rest, and the names at their ends follow the pointer. */
export function GainsGraph({ runners, span, format, marked, onMark }: GraphProps): React.ReactElement {
  const [box, width] = useWidth();
  const [time, setTime] = useState<number | null>(null);
  const [from, to] = span;
  const isNarrow = width < NARROW;
  const high = isNarrow ? 400 : 500;
  const [left, right] = [isNarrow ? 34 : 48, width - (isNarrow ? 104 : 190)];
  const bottom = high - FOOT;
  const best = Math.max(1, ...runners.map(({ row }) => row.gained));
  const x = (at: number): number => left + ((at - from) / (to - from)) * (right - left);
  const y = (gain: number): number => bottom - (gain / best) * (bottom - TOP);
  const days = useMemo(() => daysOf([from, to]), [from, to]);
  const lines = runners.map(({ points }) => points.map(([at, gain], i) => `${i ? "L" : "M"}${x(at).toFixed(1)} ${y(gain).toFixed(1)}`).join(""));

  const shownAt = time ?? to;
  const gains = runners.map((runner) => gainAt(runner, shownAt));
  const labels = spreadLabels(gains.map(y), LABEL_GAP, TOP, bottom);
  const hot = runners.findIndex(({ name }) => name === marked);
  const lit = hot < 0 ? 0 : hot;
  const point = (clientX: number, target: Element): void => {
    const at = from + ((clientX - target.getBoundingClientRect().left) / (right - left)) * (to - from);
    setTime(Math.min(to, Math.max(from, at)));
  };
  const nudge = (event: React.KeyboardEvent): void => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!by) return;
    event.preventDefault();
    setTime(Math.min(to, Math.max(from, shownAt + (by * (to - from)) / STEPS)));
  };

  return (
    <div ref={box} className="graph" style={{ height: high }}>
      {width > 0 && (
        <svg width={width} height={high} aria-label={`Gains over time of the best ${runners.length}`} role="group">
          <defs><linearGradient id="gains-heat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={placeTone(runners[lit]!.row.place)} stopOpacity="0.32" /><stop offset="1" stopColor={placeTone(runners[lit]!.row.place)} stopOpacity="0" /></linearGradient></defs>
          {valueTicks(best).map((value) => <g key={value}><line x1={left} x2={right} y1={y(value)} y2={y(value)} className="graph-rule" /><text x={left - 10} y={y(value) + 4} textAnchor="end">{short(value)}</text></g>)}
          {days.map((day, i) => {
            const wide = x(day.to) - x(day.from);
            return <g key={day.from}>{i > 0 && <line x1={x(day.from)} x2={x(day.from)} y1={bottom} y2={bottom + 6} className="graph-tick" />}{wide > (isNarrow ? 16 : 44) && <text x={x(day.from) + wide / 2} y={bottom + 20} textAnchor="middle">{isNarrow ? new Date(day.from).getDate() : dayName(day.from)}</text>}</g>;
          })}

          <path d={`${lines[lit]}L${x(to)} ${bottom}L${x(runners[lit]!.points[0]![0])} ${bottom}Z`} fill="url(#gains-heat)" />
          {lines.map((line, i) => {
            const { place } = runners[i]!.row;
            const isLava = i === hot || (hot < 0 && place <= 3);
            return (
              <g key={runners[i]!.name} className={cn("graph-line", hot >= 0 && i !== hot && "is-cold")}>
                {isLava && <path d={line} stroke="var(--g-crust)" strokeWidth={place === 1 || i === hot ? 9 : 6} />}
                <path d={line} stroke={placeTone(i === hot && place > 3 ? 2 : place)} strokeWidth={isLava ? 3.5 : 1.75} />
                {(place === 1 || i === hot) && <path d={line} stroke="var(--g-core)" strokeWidth={1.25} />}
              </g>
            );
          }).reverse()}

          {time !== null && <g><line x1={x(time)} x2={x(time)} y1={TOP - 8} y2={bottom} className="graph-cursor" /><text x={Math.min(right - 60, Math.max(left + 60, x(time)))} y={TOP - 16} textAnchor="middle" className="graph-strong">{moment(time)}</text></g>}
          {runners.map(({ name, row }, i) => (
            <g key={name} className={cn("graph-name", hot >= 0 && i !== hot && "is-cold")} onPointerEnter={() => onMark(name)} onPointerLeave={() => onMark(null)}>
              <circle cx={x(shownAt)} cy={y(gains[i]!)} r={row.place <= 3 ? 5 : 3.5} fill={placeTone(row.place)} />
              <path d={`M${right + 4} ${y(gains[i]!)}L${right + 16} ${labels[i]}`} className="graph-lead" opacity={time === null ? 1 : 0} />
              <rect x={right} y={labels[i]! - LABEL_GAP / 2} width={width - right} height={LABEL_GAP} fill="transparent" />
              <text x={right + 21} y={labels[i]! + 5} className="graph-strong">{name}</text>
              {!isNarrow && <text x={width} y={labels[i]! + 5} textAnchor="end" className="graph-value">{short(gains[i]!)}</text>}
            </g>
          ))}

          <rect
            x={left} y={TOP} width={Math.max(0, right - left)} height={bottom - TOP} fill="transparent" className="graph-field" tabIndex={0} role="slider" aria-label="Moment" aria-valuemin={from} aria-valuemax={to} aria-valuenow={shownAt}
            aria-valuetext={`${moment(shownAt)}: ${runners.map(({ name }, i) => `${name} ${format(Math.round(gains[i]!))}`).join(", ")}`}
            onPointerMove={(event) => point(event.clientX, event.currentTarget)} onPointerDown={(event) => point(event.clientX, event.currentTarget)}
            onPointerLeave={() => setTime(null)} onKeyDown={nudge} onBlur={() => setTime(null)}
          />
        </svg>
      )}
    </div>
  );
}
