import type { GoalList, PublicGoal } from "@/api/goals";

/** The year on the clock. It is read on each use, so that an open page follows New Year. */
export const thisYear = (): number => new Date().getFullYear();
/** How many years ahead a member can plan. */
const AHEAD = 2;

/** How far a goal is, from 0 to 1. */
export function shareOf(goal: PublicGoal): number {
  if (goal.type === "checkbox") return goal.checked ? 1 : 0;
  return goal.target > 0 ? Math.min(1, goal.current / goal.target) : 0;
}

/** When a goal carried over from an earlier year started, as "March 2025". Only the year where the day is not known, and null for a goal of its own year. */
export function carriedStart({ carried_from, started_on }: Pick<PublicGoal, "carried_from" | "started_on">): string | null {
  if (!carried_from) return null;
  if (!started_on) return String(carried_from);
  return new Date(started_on).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
}

export const doneIn =(goals: PublicGoal[]): number => goals.filter((goal) => shareOf(goal) === 1).length;

/** The players with goals in a year, each with only those goals. */
export function listsOf(lists: GoalList[], year: number): GoalList[] {
  return lists.map((list) => ({ ...list, goals: list.goals.filter((goal) => goal.year === year) })).filter(({ goals }) => goals.length);
}

/** From the first year with goals to the last year a member can plan. */
export function yearsOf(lists: Pick<GoalList, "goals">[], now: number = thisYear()): number[] {
  const first = lists.flatMap(({ goals }) => goals).reduce((least, { year }) => Math.min(least, year), now);
  return Array.from({ length: now + AHEAD - first + 1 }, (_, i) => first + i);
}

/** The accounts a search finds, the names that start with the text first. */
export function foundPlayers(lists: GoalList[], text: string, most: number): GoalList[] {
  const wanted = text.trim().toLowerCase();
  if (!wanted) return [];
  const placeOf = ({ rsn }: GoalList): number => (rsn.toLowerCase().startsWith(wanted) ? 0 : 1);
  return lists.filter(({ rsn }) => rsn.toLowerCase().includes(wanted)).sort((a, b) => placeOf(a) - placeOf(b) || a.rsn.localeCompare(b.rsn)).slice(0, most);
}

/** The players who changed their goals last. */
export function latestPlayers(lists: GoalList[], most: number): GoalList[] {
  const at = ({ updated_at }: GoalList): number => (updated_at ? Date.parse(updated_at) : 0);
  return lists.filter(({ goals }) => goals.length).sort((a, b) => at(b) - at(a)).slice(0, most);
}

/** The year in the address, as a search value of the goals pages. */
export function yearSearch({ year }: Record<string, unknown>): { year?: number } {
  return Number.isInteger(Number(year)) && Number(year) > 0 ? { year: Number(year) } : {};
}
