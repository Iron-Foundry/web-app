import { useEffect, useRef, useState } from "react";
import { gainAt, type Runner } from "./race";

const MIDNIGHT_HOURS = 24;

/** The colour of a line by final place: lava for the first three, cooled rock for the rest. */
export const placeTone = (place: number): string => (place <= 3 ? `var(--g${place})` : "var(--g-rock)");

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
export const short = (value: number): string => compact.format(Math.round(value));
export const dayName = (time: number): string => new Date(time).toLocaleDateString(undefined, { weekday: "short", day: "numeric" });
export const moment = (time: number): string => new Date(time).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** The width of a box, so a graph draws at its real size and its text never scales. */
export function useWidth(): [React.RefObject<HTMLDivElement | null>, number] {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!box.current) return;
    const sized = new ResizeObserver(([entry]) => setWidth(Math.round(entry!.contentRect.width)));
    sized.observe(box.current);
    return () => sized.disconnect();
  }, []);
  return [box, width];
}

/** Round values from 0 to at most `best`. */
export function valueTicks(best: number, most = 5): number[] {
  const rough = best / most;
  const size = 10 ** Math.floor(Math.log10(Math.max(1, rough)));
  const step = [1, 2, 5, 10].map((by) => by * size).find((by) => by >= rough) ?? size;
  return Array.from({ length: Math.floor(best / step) + 1 }, (_, i) => i * step);
}

export interface Day {
  from: number;
  to: number;
}

/** The calendar days of the race, in the reader's own time zone. */
export function daysOf([from, to]: [number, number]): Day[] {
  const days: Day[] = [];
  const next = new Date(from);
  for (let start = from; start < to;) {
    next.setHours(MIDNIGHT_HOURS, 0, 0, 0);
    const end = Math.min(to, next.getTime());
    days.push({ from: start, to: end });
    start = end;
  }
  return days;
}

export const dayGains = (runner: Runner, days: Day[]): number[] => days.map(({ from, to }) => Math.max(0, gainAt(runner, to) - gainAt(runner, from)));

/** Moves labels apart so each keeps `gap` to the next, inside `low` to `high`. */
export function spreadLabels(wanted: number[], gap: number, low: number, high: number): number[] {
  const order = wanted.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  order.forEach((label, k) => { label.y = Math.max(label.y, k ? order[k - 1]!.y + gap : low); });
  for (let k = order.length - 1; k >= 0; k -= 1) order[k]!.y = Math.min(order[k]!.y, k === order.length - 1 ? high : order[k + 1]!.y - gap);
  const placed = new Array<number>(wanted.length);
  order.forEach(({ y, i }) => { placed[i] = y; });
  return placed;
}

export interface GraphProps {
  runners: Runner[];
  span: [number, number];
  format: (value: number) => string;
  /** The player the reader points at, in the graph or in the list beside it. */
  marked: string | null;
  onMark: (name: string | null) => void;
}
