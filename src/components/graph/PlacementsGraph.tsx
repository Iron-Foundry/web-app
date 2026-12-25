import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { gainAt, placesOf } from "./race";
import { DEPTH, LAVA, LavaPool, Pillar, RIM } from "./basalt";
import { dayName, daysOf, short, useWidth, type GraphProps } from "./scales";

const TIGHT = 64;
const WIDEST = 104;
const GLOW = 130;
const NUMBERS = ["#ffd76a", "#ff9a2e", "#ff7a45"];
const LATER_NUMBER = "#d08a70";

/** A pillar per player, side by side. The better the placement on the chosen day, the higher the pillar. */
export function PlacementsGraph({ runners, span, marked, onMark }: GraphProps): React.ReactElement {
  const [box, width] = useWidth();
  const days = useMemo(() => daysOf(span), [span]);
  const [day, setDay] = useState(days.length - 1);
  const gains = runners.map((runner) => gainAt(runner, days[day]!.to));
  const places = placesOf(gains);
  const slot = width / runners.length;
  const isTight = slot < TIGHT;
  const [head, reach] = isTight ? [112, 190] : [58, 300];
  const level = head + reach;
  const high = level + LAVA + RIM + 30;
  const wide = Math.min(slot * 0.86, WIDEST);
  const number = Math.min(38, wide * 0.42);
  const isAny = runners.some(({ name }) => name === marked);
  /* A player with no gain yet has no placement, and the pillar stays under the lava. */
  const topOf = (i: number): number => (gains[i]! > 0 ? head + ((places[i]! - 1) / runners.length) * (reach - 24) : level + 26);

  return (
    <>
      <p className="day-choices">{days.map(({ from }, i) => <button key={from} type="button" className="board-choice" aria-pressed={i === day} onClick={() => setDay(i)}>{dayName(from)}</button>)}</p>
      <div ref={box} className="graph" style={{ height: high }}>
        {width > 0 && (
          <svg width={width} height={high} role="img" aria-label={`Placements on ${dayName(days[day]!.from)}: ${runners.map(({ name }, i) => `${name} ${gains[i]! > 0 ? places[i] : "no gain yet"}`).join(", ")}`}>
            <defs>
              <linearGradient id="pool-lava" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffc23a" /><stop offset="0.45" stopColor="#f2701a" /><stop offset="1" stopColor="#b5300a" /></linearGradient>
              <linearGradient id="pool-glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff7a1a" stopOpacity="0" /><stop offset="1" stopColor="#ff8a24" stopOpacity="0.62" /></linearGradient>
              <clipPath id="over-lava"><rect x={0} y={-40} width={width} height={level + 46} /></clipPath>
            </defs>
            <g clipPath="url(#over-lava)">
              {runners.map(({ name }, i) => (
                <g key={name} className={cn("stone", isAny && name !== marked && "is-cold")} style={{ transform: `translate(${(i + 0.5) * slot}px, ${topOf(i)}px)` }} onPointerEnter={() => onMark(name)} onPointerLeave={() => onMark(null)}>
                  <Pillar wide={wide} tall={reach + 40} seed={i * 13 + 5} />
                  <text y={DEPTH + number + 6} textAnchor="middle" className="stone-place" style={{ fontSize: number, fill: NUMBERS[places[i]! - 1] ?? LATER_NUMBER }}>{gains[i]! > 0 ? places[i] : ""}</text>
                  {isTight ? <text transform="translate(5 -20) rotate(-90)" className="stone-name">{name}</text> : <text y={-22} textAnchor="middle" className="stone-name">{name}</text>}
                </g>
              ))}
              <rect x={0} y={level - GLOW} width={width} height={GLOW + 6} fill="url(#pool-glow)" pointerEvents="none" />
            </g>
            <LavaPool width={width} level={level} />
            {runners.map(({ name }, i) => <text key={name} x={(i + 0.5) * slot} y={high - 6} textAnchor="middle" className={cn(isTight && "stone-small")}>{gains[i]! > 0 ? `+${short(gains[i]!)}` : ""}</text>)}
          </svg>
        )}
      </div>
    </>
  );
}
