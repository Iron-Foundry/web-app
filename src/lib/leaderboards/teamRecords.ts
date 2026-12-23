import { sizeBounds } from "./activities";
import type { BoardEntry } from "./boards";
import { plainName } from "./entries";

interface TimedRow {
  player_name: string;
  time_seconds: number;
}

/** The names of a record: "A", "A and B" or "A, B and C". */
export function recordNames(text: string): string[] {
  return plainName(text).split(/, | and /).map((name) => name.trim()).filter(Boolean);
}

/** Rows with one time are one record while their names fit in one team. More names than that are a tie of teams. */
function joinEqualTimes(rows: TimedRow[], most: number): { seconds: number; names: string[] }[] {
  const byTime = new Map<number, string[][]>();
  for (const { player_name, time_seconds } of rows) byTime.set(time_seconds, [...(byTime.get(time_seconds) ?? []), recordNames(player_name)]);
  return [...byTime].sort(([a], [b]) => a - b).flatMap(([seconds, teams]) => {
    const together = [...new Map(teams.flat().map((name) => [name.toLowerCase(), name])).values()];
    return together.length <= most ? [{ seconds, names: together }] : teams.map((names) => ({ seconds, names }));
  });
}

/** The best time of each team, with all names it holds and how many have none. `rankOf` takes a name in lower case. */
export function bestPerTeam(rows: TimedRow[], size: string, rankOf: Map<string, string>): BoardEntry[] {
  const { least, most } = sizeBounds(size);
  const best = new Map<string, BoardEntry>();
  for (const { seconds, names } of joinEqualTimes(rows, most)) {
    const [first] = names;
    const team = names.map((name) => name.toLowerCase()).sort().join("|");
    if (!first || best.has(team)) continue;
    const members = names.map((name) => ({ name, rank: rankOf.get(name.toLowerCase()) ?? null }));
    const missing = Math.max(0, least - names.length);
    const others = names.length - 1 + missing;
    best.set(team, { name: others ? `${first} +${others}` : first, rank: members[0]!.rank, value: seconds, members, missing });
  }
  return [...best.values()];
}
