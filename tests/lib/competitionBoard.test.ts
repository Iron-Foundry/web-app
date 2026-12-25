import { describe, expect, test } from "bun:test";
import { matchingMetrics } from "@/components/competitions/Metrics";
import { competitionFor } from "@/components/competitions/useCompetitionPage";
import { gainAt, mergeHistories, placesOf, raceSpan, runnersOf, type Runner } from "@/components/graph/race";
import { dayGains, daysOf, spreadLabels, valueTicks } from "@/components/graph/scales";
import { categorizeMetricTabs } from "@/lib/competition-metric-groups";
import { buildMetricTabs } from "@/lib/competitions";
import type { Competition, CompetitionStatus } from "@/types/competitions";

const HOUR = 3_600_000;
const runner = (points: [number, number][], gained = points.at(-1)?.[1] ?? 0): Runner => ({ name: "Ada", row: { place: 1, name: "Ada", gained }, points });
const history = (player_name: string, ...values: [string, number][]) => ({ player_name, history: values.map(([date, value]) => ({ date, value })) });
const comp = (id: number, status: CompetitionStatus): Competition => ({ id, title: `C${id}`, metric: "zulrah", type: "classic", startsAt: "", endsAt: "", status, participantCount: 0 });

describe("raceSpan", () => {
  test.each([
    [[runner([[5, 1], [9, 2]]), runner([[2, 1]])], [2, 9]],
    [[runner([[5, 1]]), runner([[5, 3]])], null],
    [[runner([])], null],
  ] as [Runner[], [number, number] | null][])("needs two different moments", (runners, span) => {
    expect(raceSpan(runners)).toEqual(span);
  });
});

test("gainAt rises evenly between two moments", () => {
  const one = runner([[10, 0], [20, 100]], 120);
  expect([5, 10, 15, 20].map((time) => gainAt(one, time))).toEqual([0, 0, 50, 120]);
});

test("placesOf shares a place between equal gains", () => {
  expect(placesOf([5, 9, 5, 1])).toEqual([2, 1, 2, 4]);
});

test("runnersOf finds a renamed player by gain", () => {
  const [ada, bo] = runnersOf([{ place: 1, name: "Ada", gained: 9 }, { place: 2, name: "Bo", gained: 4 }], [history("ada", ["2026-01-01", 9]), history("Old Bo", ["2026-01-02", 4])]);
  expect(ada!.points).toEqual([[Date.parse("2026-01-01"), 9]]);
  expect(bo!.points).toEqual([[Date.parse("2026-01-02"), 4]]);
});

test("mergeHistories adds the modes of a raid", () => {
  const [ada] = mergeHistories([[history("Ada", ["2026-01-01", 1], ["2026-01-03", 5])], [history("Ada", ["2026-01-02", 10])]]);
  expect(ada!.history.map(({ value }) => value)).toEqual([1, 11, 15]);
});

test("the gains of all days add up", () => {
  const from = new Date(2026, 0, 1, 18).getTime();
  const span: [number, number] = [from, from + 40 * HOUR];
  const days = daysOf(span);
  expect(days).toHaveLength(3);
  expect(dayGains(runner([[from, 0], [span[1], 80]]), days).reduce((sum, gain) => sum + gain, 0)).toBeCloseTo(80);
});

test.each([[0, [0]], [10, [0, 2, 4, 6, 8, 10]], [130, [0, 50, 100]]])("valueTicks(%i)", (best, ticks) => {
  expect(valueTicks(best)).toEqual(ticks);
});

test("spreadLabels keeps the gap inside the box", () => {
  expect(spreadLabels([98, 97, 10], 10, 0, 100)).toEqual([100, 90, 10]);
});

describe("competitionFor", () => {
  test("latest prefers the running one", () => {
    expect(competitionFor("latest", [comp(1, "upcoming"), comp(2, "ongoing")])?.id).toBe(2);
    expect(competitionFor("latest", [comp(1, "upcoming"), comp(3, "finished")])?.id).toBe(1);
  });
  test("an id opens that competition alone", () => {
    expect(competitionFor("3", [comp(3, "finished")])?.id).toBe(3);
    expect(competitionFor("4", [comp(3, "finished")])).toBeUndefined();
  });
});

test("matchingMetrics drops a category with no match", () => {
  const found = matchingMetrics(categorizeMetricTabs(buildMetricTabs(["zulrah", "attack"])), " ZUL ");
  expect(found.map(({ name, tabs }) => [name, tabs.length])).toEqual([["Bosses", 1]]);
});
