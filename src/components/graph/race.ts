import type { OvertimePlayerSeries } from "@/types/competitions";

export interface RaceRow {
  place: number;
  name: string;
  gained: number;
}

/** One line of a graph: the gain at each moment the site knows. */
export interface Runner {
  name: string;
  row: RaceRow;
  /** Time in milliseconds and gain, oldest first. Empty where the site holds no history. */
  points: [number, number][];
}

const pointsOf = ({ history }: OvertimePlayerSeries): [number, number][] => history.map(({ date, value }) => [Date.parse(date), value]);

/** Adds up the histories of a player over the modes of a raid. */
export function mergeHistories(lists: OvertimePlayerSeries[][]): OvertimePlayerSeries[] {
  const names = [...new Set(lists.flat().map(({ player_name }) => player_name))];
  return names.map((player_name) => {
    const own = lists.flatMap((list) => list.filter((one) => one.player_name === player_name));
    const dates = [...new Set(own.flatMap(({ history }) => history.map(({ date }) => date)))].sort();
    const valueAt = ({ history }: OvertimePlayerSeries, date: string): number => history.findLast((point) => point.date <= date)?.value ?? 0;
    return { player_name, history: dates.map((date) => ({ date, value: own.reduce((sum, one) => sum + valueAt(one, date), 0) })) };
  });
}

/** Joins the standings with their history. A renamed player has their old name in the history, and is found by the same last gain. */
export function runnersOf(rows: RaceRow[], series: OvertimePlayerSeries[]): Runner[] {
  const names = new Set(rows.map(({ name }) => name.toLowerCase()));
  const strays = series.filter(({ player_name }) => !names.has(player_name.toLowerCase()));
  return rows.map((row) => {
    const own = series.find(({ player_name }) => player_name.toLowerCase() === row.name.toLowerCase());
    const found = own ?? strays.find(({ history }) => history.at(-1)?.value === row.gained);
    return { name: row.name, row, points: found ? pointsOf(found) : [] };
  });
}

/** The gain of a runner at a time. Between two known moments it rises evenly. */
export function gainAt({ row, points }: Runner, time: number): number {
  const last = points.at(-1);
  if (!last || time >= last[0]) return row.gained;
  const next = points.findIndex(([at]) => at > time);
  if (next <= 0) return 0;
  const [[from, low], [to, high]] = [points[next - 1]!, points[next]!];
  return low + ((high - low) * (time - from)) / (to - from);
}

/** The first and the last moment of the race, or null where the site holds no history. */
export function raceSpan(runners: Runner[]): [number, number] | null {
  const times = runners.flatMap(({ points }) => points.map(([at]) => at));
  const [first, last] = [Math.min(...times), Math.max(...times)];
  return first < last ? [first, last] : null;
}

/** The place of each runner by its gain. Equal gains share a place. */
export const placesOf = (gains: number[]): number[] => gains.map((gain) => gains.filter((other) => other > gain).length + 1);
