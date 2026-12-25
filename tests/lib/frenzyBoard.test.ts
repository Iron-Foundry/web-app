import { describe, expect, test } from "bun:test";
import { itemsOf, pointsOf, tierCount, tiersOf, type TeamSheet } from "@/components/frenzy/board/cards";
import { neighboursOf } from "@/components/frenzy/lava/FrenzyLava";
import { rankedTeams, runnersFrom, scoreParts, teamLines } from "@/components/frenzy/pages/standings";
import type { FrenzyBoard, FrenzyHistoryPoint, FrenzyTeamSummary } from "@/types/frenzy";
import type { FrenzyItem } from "@/types/frenzyTemplate";

const item = (name: string, required: number, duplicate_required: number): FrenzyItem => ({ name, points: 100, required, duplicate_required, icon_url: null, drop_denom: null, kph: null });
const BOARD = {
  tiers: { Hard: { sources: [{ name: "Zulrah", hovertext: "", icon_url: "", items: [item("Tanzanite fang", 2, 1), item("Magic fang", 1, 0)] }] } },
  activities: [], milestones: {}, section_icons: {},
  multipliers: [{ name: "Venom", description: "", requirement: ["Magic fang"], affects: ["Zulrah"], factor: 2 }],
} as unknown as FrenzyBoard;
const PROGRESS = { "Hard.Zulrah.Tanzanite fang": 1, "Hard.Zulrah.Magic fang": 1 };

const team = (name: string, total_points: number, changes: Partial<FrenzyTeamSummary> = {}): FrenzyTeamSummary => ({ id: 1, name, slug: name, icon_url: null, sort_order: 0, total_points, pending_points: 0, tier_points: {}, activity_points: 0, milestone_points: 0, ...changes });
const gain = (hour: number, total_points: number, player_gains: Record<string, number>): FrenzyHistoryPoint => ({ timestamp: new Date(hour * 3_600_000).toISOString(), total_points, player_rsn: "Ada", player_gains, submission_type: "item", payload: {} });

describe("the board", () => {
  test("one copy of each item gives Frenzy", () => {
    const [card] = tiersOf(BOARD, PROGRESS)[0]!.cards;
    expect([card!.isFrenzy, card!.factor, card!.points, card!.done]).toEqual([true, 2, 500, 1]);
  });
  test("without progress nothing is held", () => {
    const [tier] = tiersOf(BOARD);
    expect([tier!.cards[0]!.isFrenzy, tierCount(tier!, false), tierCount(tier!, true)]).toEqual([false, "2 items", "0/2 items · 0 pts"]);
  });
  test("an item asks for its duplicates too", () => {
    const [fang] = itemsOf(tiersOf(BOARD, PROGRESS)[0]!.cards[0]!);
    expect([fang!.value, fang!.need, fang!.held, fang!.earned]).toEqual([100, 3, 1, 100]);
  });
  test("pointsOf counts a missing card as 0", () => {
    const { cards } = tiersOf(BOARD, PROGRESS)[0]!;
    const sheets: TeamSheet[] = [{ team: team("A", 1), cards: new Map([[cards[0]!.key, cards[0]!]]) }, { team: team("B", 0), cards: new Map() }];
    expect(pointsOf(cards, sheets)).toEqual([500, 0]);
  });
});

test("neighboursOf names the sides with Frenzy", () => {
  expect(neighboursOf((row, column) => row === 1 && column >= 0 && column < 2, 1, 1)).toEqual({ above: false, below: false, left: true, right: false });
});

test("rankedTeams keeps the order of its input", () => {
  const teams = [team("A", 1), team("B", 5)];
  expect(rankedTeams(teams).map(({ name }) => name)).toEqual(["B", "A"]);
  expect(teams[0]!.name).toBe("A");
});

test("scoreParts orders the tiers and drops 0", () => {
  expect(scoreParts(team("A", 9, { tier_points: { Misc: 1, Elite: 2, Easy: 3, Hard: 0 }, milestone_points: 4 }))).toEqual([["Easy", 3], ["Elite", 2], ["Misc", 1], ["Milestones", 4]]);
});

describe("runnersFrom", () => {
  test("places the lines by their last value", () => {
    const runners = runnersFrom([{ name: "A", points: [[1, 5]] }, { name: "B", points: [[1, 9]] }, { name: "C", points: [] }], null);
    expect(runners.map(({ row }) => row)).toEqual([{ place: 1, name: "B", gained: 9 }, { place: 2, name: "A", gained: 5 }]);
  });
  test("a range starts at the value before it", () => {
    expect(runnersFrom([{ name: "A", points: [[1, 5], [4, 9]] }], 3)[0]!.points).toEqual([[3, 5], [4, 9]]);
  });
});

test("teamLines puts the team before its players", () => {
  const series = [gain(1, 10, { Ada: 10 }), gain(2, 40, { Bo: 30 })];
  expect(teamLines("Team", series, "all").map(({ name, points }) => [name, points.at(-1)![1]])).toEqual([["Team", 40], ["Bo", 30], ["Ada", 10]]);
  expect(teamLines("Team", series, "Ada")).toHaveLength(1);
});
