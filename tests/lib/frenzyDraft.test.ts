import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  backupListNote,
  DRAFT_RANK_FILTER,
  filterPool,
  gridRounds,
  hasTeamsPlaying,
  isBeforeDraft,
  lockedCaptainIds,
  pickAt,
  recentPicks,
  snakeSlot,
} from "@/lib/frenzyDraft";
import type { DraftMember, DraftView } from "@/types/frenzyDraft";

const FIXTURE = join(import.meta.dir, "../../../fixtures/frenzy_snake.json");

const member = (rsn: string, pick: number | null, clanRank: string | null = "ruby"): DraftMember => ({
  signup_id: pick ?? 0,
  rsn,
  timezone: null,
  clan_rank: clanRank,
  points: 100,
  wants_captain: false,
  pick_number: pick,
  pick_kind: pick === null ? null : "drafted",
});

const view = (members: DraftMember[][], pool: DraftMember[] = []): DraftView => ({
  event_id: 1,
  mode: "full",
  top_picks: 5,
  state: "picking",
  next_pick: 1,
  picking_team_id: null,
  captains: [],
  teams: members.map((m, i) => ({
    team_id: i + 1,
    name: `T${i}`,
    captain: member(`Cap ${i}`, null),
    captain_discord_user_id: String(i),
    members: m,
  })),
  pool,
});

describe("isBeforeDraft", () => {
  test.each([
    ["loading", undefined, false],
    ["no draft", null, true],
    ["setup", { ...view([]), state: "setup" as const }, true],
    ["drawn", { ...view([]), state: "drawn" as const }, true],
    ["picking", { ...view([]), state: "picking" as const }, false],
    ["complete", { ...view([]), state: "complete" as const }, false],
  ])("%s gives %p", (_label, draft, expected) => {
    expect(isBeforeDraft(draft)).toBe(expected);
  });
});

describe("backupListNote", () => {
  const complete = { ...view([]), state: "complete" as const };
  test.each([
    ["picking, unplaced", view([]), { team_id: null }, null],
    ["complete, not signed up", complete, null, "The draft is done. Signing up puts you on the backup list."],
    ["complete, unplaced", complete, { team_id: null }, "The draft is done. You are on the backup list."],
    ["complete, on a team", complete, { team_id: 3 }, null],
  ])("%s gives %p", (_label, draft, mine, expected) => {
    expect(backupListNote(draft, mine)).toBe(expected);
  });
});

describe("hasTeamsPlaying", () => {
  const complete = { ...view([]), state: "complete" as const };
  test.each([
    ["signups open, no draft", true, null, false],
    ["signups open, picking", true, view([]), false],
    ["signups open, draft complete", true, complete, true],
    ["signups closed, no draft", false, null, true],
  ])("%s gives %p", (_label, signupsOpen, draft, expected) => {
    expect(hasTeamsPlaying(signupsOpen, draft)).toBe(expected);
  });
});

describe("snakeSlot", () => {
  test.skipIf(!existsSync(FIXTURE))("matches the API's shared fixture", () => {
    const { cases } = JSON.parse(readFileSync(FIXTURE, "utf8")) as { cases: { team_count: number; slots: number[] }[] };
    for (const { team_count, slots } of cases) {
      expect(slots.map((_, i) => snakeSlot(i + 1, team_count))).toEqual(slots);
    }
  });

  test("pickAt inverts the slot of each grid cell", () => {
    expect([1, 2, 3].map((round) => pickAt(round, 0, 3))).toEqual([1, 6, 7]);
  });
});

describe("recentPicks", () => {
  test("lists the newest picks first with their captain", () => {
    const recent = recentPicks(view([[member("A", 1), member("D", 4)], [member("B", 2), member("C", 3)]]), 2);
    expect(recent).toEqual([
      { pick: 4, round: 2, captain: "Cap 0", rsn: "D" },
      { pick: 3, round: 2, captain: "Cap 1", rsn: "C" },
    ]);
  });
});

describe("gridRounds", () => {
  test("a full draft draws a round per team slot left", () => {
    expect(gridRounds(view([[member("A", 1)], []], [member("B", null), member("C", null)]))).toBe(2);
  });

  test("a sub adds no round", () => {
    const sub: DraftMember = { ...member("S", null), pick_kind: "sub" };
    expect(gridRounds(view([[member("A", 1), sub], [member("B", 2)]]))).toBe(1);
  });
});

describe("lockedCaptainIds", () => {
  const withCaptain = (state: DraftView["state"]): DraftView => ({ ...view([]), state, captains: [{ ...member("Cap", null), signup_id: 7 }] });
  test.each([
    ["no draft", null, []],
    ["setup", withCaptain("setup"), []],
    ["drawn", withCaptain("drawn"), [7]],
    ["complete", withCaptain("complete"), [7]],
  ])("%s locks %p", (_label, draft, expected) => {
    expect([...lockedCaptainIds(draft)]).toEqual(expected);
  });
});

describe("filterPool", () => {
  test("matches the search and the in-game rank together", () => {
    const pool = [member("Iron Lung", null), member("Iron Fist", null, "onyx"), member("Iron Man", null, null), member("Slag", null)];
    expect(filterPool(pool, "iron", "Ruby").map((m) => m.rsn)).toEqual(["Iron Lung"]);
  });
});

test("the rank filter runs Sapphire to Zenyte", () => {
  expect(DRAFT_RANK_FILTER).toEqual(["Sapphire", "Emerald", "Ruby", "Diamond", "Dragonstone", "Onyx", "Zenyte"]);
});
