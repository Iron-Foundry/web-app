import { describe, expect, test } from "bun:test";
import { personalBestBoards } from "@/lib/leaderboards/personalBests";
import type { PbEntry } from "@/types/leaderboard";

const pb = (activity: string, player_name: string, time_seconds: number, variant = ""): PbEntry =>
  ({ activity, player_name, time_seconds, variant }) as PbEntry;

describe("personal best boards", () => {
  test("one raid is one board", () => {
    const [raid, ...others] = personalBestBoards([
      pb("Tombs of Amascut (team size: 2) Expert mode", "Ann and Bob", 900, "Challenge"),
      pb("Tombs of Amascut (team size: 2) Expert mode", "Ann and Bob", 1000, "Overall"),
      pb("Tombs of Amascut (team size: 1) Entry mode", "Ann", 700, "Overall"),
    ], new Map(), undefined);
    expect(others).toEqual([]);
    expect(raid?.modes.map(({ mode, size, variant }) => [mode, size, variant])).toEqual([
      ["Entry", "Solo", "Overall"], ["Expert", "2", "Overall"], ["Expert", "2", "Challenge"],
    ]);
  });

  test("a player keeps their best time", () => {
    const [board] = personalBestBoards([pb("Zulrah", "Iron\u00a0Ann", 70), pb("Zulrah", "Iron Ann", 60)], new Map(), undefined);
    expect(board?.modes[0]?.entries).toEqual([{ name: "Iron Ann", rank: null, value: 60 }]);
  });

  test("an unknown activity goes to Others", () => {
    expect(personalBestBoards([pb("New Boss", "Ann", 60)], new Map(), undefined)[0]).toMatchObject({ name: "New Boss", shelf: "Others", model: null });
  });
});
