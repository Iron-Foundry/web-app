import { describe, expect, test } from "bun:test";
import { bestPerTeam } from "@/lib/leaderboards/teamRecords";

const ranks = new Map([["ann", "Ruby"]]);
const row = (player_name: string, time_seconds: number): { player_name: string; time_seconds: number } => ({ player_name, time_seconds });

describe("team records", () => {
  test("rows of one time join one team", () => {
    const [entry, ...others] = bestPerTeam([row("Ann", 60), row("Bob and Cid", 60)], "3", ranks);
    expect(others).toEqual([]);
    expect(entry).toMatchObject({ name: "Ann +2", rank: "Ruby", value: 60, missing: 0 });
    expect(entry?.members?.map(({ name }) => name)).toEqual(["Ann", "Bob", "Cid"]);
  });

  test("too many names stay separate teams", () => {
    expect(bestPerTeam([row("Ann and Bob", 60), row("Cid and Dan", 60)], "2", ranks)).toHaveLength(2);
  });

  test("a team keeps its best time", () => {
    const entries = bestPerTeam([row("Ann and Bob", 90), row("Bob and Ann", 60)], "2", ranks);
    expect(entries.map(({ value }) => value)).toEqual([60]);
  });

  test("members without a name are counted", () => {
    expect(bestPerTeam([row("Ann", 60)], "4", ranks)[0]).toMatchObject({ name: "Ann +3", missing: 3 });
  });
});
