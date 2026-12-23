import { describe, expect, test } from "bun:test";
import { pointsParts, rankedMembers, standingPlayers } from "@/lib/leaderboards/ranking";
import type { RankingPlayer } from "@/types/leaderboard";

const player = (rsn: string, clan_rank: string | null = null): RankingPlayer =>
  ({ rsn, clan_rank, rank: "Rank 1", points: 100, boss_points: 60, skill_points: 30, alts: [], updated_at: "", discord_user_id: null, username: null });
const players = rankedMembers(["Ann", "Anna", "Annie", "Hanna", "Joanne", "Bob"].map((name) => player(name, name === "Bob" ? "Ruby" : null)));
const all = { rank: null, wom: null, search: "" };

describe("standing players", () => {
  test.each([
    ["no filter raises first place", all, [0]],
    ["a full name raises one player", { ...all, search: "ann" }, [0]],
    ["a few matches all stand", { ...all, search: "nna" }, [1, 3]],
    ["five matches raise nobody", { ...all, search: "nn" }, []],
    ["a rank raises its players", { ...all, rank: "Ruby" }, [5]],
    ["no match raises nobody", { ...all, search: "zed" }, []],
  ])("%s", (_, filter, expected) => {
    expect(standingPlayers(players, filter)).toEqual(expected);
  });
});

test("prestige is what is left over", () => {
  expect(pointsParts(player("Ann")).map(({ label, value }) => [label, value])).toEqual([["PvM", 60], ["Skilling", 30], ["Prestige", 10]]);
});
