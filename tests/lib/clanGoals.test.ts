import { describe, expect, test } from "bun:test";
import type { GoalList, PublicGoal } from "@/api/goals";
import { carriedStart, foundPlayers, latestPlayers, listsOf, shareOf, yearSearch, yearsOf } from "@/components/goals/goalLists";
import { shownYear } from "@/components/goals/GoalsPage";
import { applySnapshot } from "@/components/profile/goalSnapshot";

const goal = (changes: Partial<PublicGoal> = {}): PublicGoal => ({ id: "a", title: "Zulrah", category: "osrs", current: 50, target: 200, unit: "kc", year: 2026, ...changes });
const list = (rsn: string, goals: PublicGoal[] = [], updated_at: string | null = null): GoalList => ({ rsn, goals, updated_at, clan_rank: null, discord_rank: null });

test.each([
  [{}, 0.25],
  [{ current: 900 }, 1],
  [{ target: 0 }, 0],
  [{ type: "checkbox", checked: true }, 1],
  [{ type: "checkbox", checked: false, current: 1, target: 1 }, 0],
] as [Partial<PublicGoal>, number][])("shareOf(%p) is %p", (changes, share) => {
  expect(shareOf(goal(changes))).toBe(share);
});

test.each([
  [{ carried_from: 2025, started_on: "2025-03-01" }, "March 2025"],
  [{ carried_from: 2025 }, "2025"],
  [{ started_on: "2026-03-01" }, null],
] as [Partial<PublicGoal>, string | null][])("carriedStart(%p) is %p", (changes, start) => {
  expect(carriedStart(goal(changes))).toBe(start);
});

test("listsOf keeps players with goals that year", () => {
  const lists = [list("Ada", [goal(), goal({ id: "b", year: 2027 })]), list("Bo")];
  expect(listsOf(lists, 2027).map(({ rsn, goals }) => [rsn, goals.length])).toEqual([["Ada", 1]]);
});

describe("the years", () => {
  test("run two years past the clock", () => {
    expect(yearsOf([list("Ada", [goal({ year: 2025 })])], 2026)).toEqual([2025, 2026, 2027, 2028]);
  });
  test("hold the year of the address", () => {
    const { year, years } = shownYear(9999, []);
    expect(year).toBe(years.at(-1)!);
  });
  test.each([[{ year: "2027" }, { year: 2027 }], [{ year: "x" }, {}], [{}, {}]])("yearSearch(%p)", (search, found) => {
    expect(yearSearch(search)).toEqual(found);
  });
});

test("foundPlayers puts names that start first", () => {
  const lists = [list("Iron Ada"), list("Ada"), list("Bo")];
  expect(foundPlayers(lists, " ada ", 8).map(({ rsn }) => rsn)).toEqual(["Ada", "Iron Ada"]);
});

test("latestPlayers leaves out players without goals", () => {
  const lists = [list("Ada", [goal()], "2026-01-01T00:00:00Z"), list("Bo", [goal()], "2026-02-01T00:00:00Z"), list("Cy", [], "2026-03-01T00:00:00Z")];
  expect(latestPlayers(lists, 3).map(({ rsn }) => rsn)).toEqual(["Bo", "Ada"]);
});

test("applySnapshot shows an unranked metric as 0", () => {
  const tracked = { ...goal(), type: undefined, checked: undefined, wmMetricType: "boss_kc", wmMetric: "zulrah" } as const;
  expect(applySnapshot([tracked], { skills: {}, bosses: { zulrah: -1 }, activities: {} })[0]?.current).toBe(0);
});
