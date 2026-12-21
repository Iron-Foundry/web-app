import type { PlayerStats } from "@/types/frenzyPlayerCards";

/** One shown value: the figure, and an optional muted note such as the day it fell on. */
export interface StatCell {
  value: string;
  note?: string;
}

/** One stat row: a cell a player, and the index of the best cell where a best exists. */
export interface StatRow {
  label: string;
  cells: StatCell[];
  best: number | null;
}

type Day = PlayerStats["days"][number];
type DayKey = "points" | "ehb" | "ehp";

const whole = (n: number): string => n.toLocaleString();
const tenth = (n: number): string => n.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const DAY_KINDS: { key: DayKey; label: string; shown: (n: number) => string }[] = [
  { key: "points", label: "Points", shown: whole },
  { key: "ehb", label: "EHB", shown: tenth },
  { key: "ehp", label: "EHP", shown: tenth },
];

/** A calendar day such as "Thu 11 Dec"; the day is a date with no zone. */
export function dayLabel(day: string): string {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", timeZone: "UTC" });
}

function bestOf(values: (number | null)[]): number | null {
  const known = values.filter((v): v is number => v !== null);
  return known.length ? values.indexOf(Math.max(...known)) : null;
}

function numbers(label: string, values: (number | null)[], shown: (n: number) => string): StatRow {
  return { label, cells: values.map((v) => ({ value: v === null ? "-" : shown(v) })), best: bestOf(values) };
}

/** The day with the most and the day with the least of `key`; the first day wins a tie. */
export function bestAndWorst(days: Day[], key: DayKey): [Day, Day] | null {
  const first = days[0];
  if (!first) return null;
  return days.reduce<[Day, Day]>(([hi, lo], d) => [d[key] > hi[key] ? d : hi, d[key] < lo[key] ? d : lo], [first, first]);
}

function dayRows(stats: PlayerStats[]): StatRow[] {
  return DAY_KINDS.flatMap(({ key, label, shown }) => {
    const pairs = stats.map((s) => bestAndWorst(s.days, key));
    const cell = (d: Day | undefined): StatCell => (d ? { value: shown(d[key]), note: dayLabel(d.day) } : { value: "-" });
    return [
      { label: `Best day, ${label}`, cells: pairs.map((p) => cell(p?.[0])), best: null },
      { label: `Worst day, ${label}`, cells: pairs.map((p) => cell(p?.[1])), best: null },
    ];
  });
}

/** The luck row; Luckiest and Driest mark the extremes among two or more players. */
function luckRow(stats: PlayerStats[]): StatRow {
  const ratios = stats.map((s) => s.luck.ratio);
  const known = ratios.filter((r): r is number => r !== null);
  const marked = known.length > 1;
  const cells = stats.map(({ luck }) => {
    if (luck.ratio === null) return { value: "-" };
    const mark = marked && luck.ratio === Math.max(...known) ? " · Luckiest"
      : marked && luck.ratio === Math.min(...known) ? " · Driest" : "";
    return { value: `${luck.drops} of ${tenth(luck.expected)} expected (${luck.ratio.toFixed(2)}x)${mark}` };
  });
  return { label: "Card drops", cells, best: bestOf(ratios) };
}

function cardsCell(s: PlayerStats): StatCell {
  const text = s.cards.map((c) => (c.kc === null ? c.card : `${c.card} ${whole(c.kc)}`)).join(", ");
  return { value: text || "-" };
}

/** The Wise Old Man rows of the compare view and the dialog, one cell a player. */
export function statRows(stats: PlayerStats[]): StatRow[] {
  return [
    numbers("EHB gained", stats.map((s) => s.event.ehb), tenth),
    numbers("EHP gained", stats.map((s) => s.event.ehp), tenth),
    numbers("XP gained", stats.map((s) => s.event.xp), whole),
    numbers("Points per EHB", stats.map((s) => s.points_per_ehb), whole),
    luckRow(stats),
    ...dayRows(stats),
    { label: "Account type", cells: stats.map((s) => ({ value: s.account.type.replace(/^\w/, (c) => c.toUpperCase()) })), best: null },
    numbers("Total level", stats.map((s) => s.account.level), whole),
    numbers("Total XP", stats.map((s) => s.account.xp), whole),
    numbers("EHB", stats.map((s) => s.account.ehb), tenth),
    numbers("EHP", stats.map((s) => s.account.ehp), tenth),
    { label: "Kill count, top cards", cells: stats.map(cardsCell), best: null },
  ];
}
