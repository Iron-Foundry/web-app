import { describe, expect, test } from "bun:test";
import { lastDraftedPick, newDraftedPick, upNext } from "@/lib/frenzyDraftTurn";
import type { DraftMember, DraftView } from "@/types/frenzyDraft";

const member = (rsn: string, pick: number, kind: DraftMember["pick_kind"] = "drafted"): DraftMember => ({
  signup_id: pick,
  rsn,
  timezone: null,
  clan_rank: null,
  points: null,
  wants_captain: false,
  pick_number: pick,
  pick_kind: kind,
});

const view = (members: DraftMember[][], nextPick: number): DraftView => ({
  event_id: 1,
  mode: "top_picks",
  top_picks: 2,
  state: "picking",
  next_pick: nextPick,
  picking_team_id: null,
  captains: [],
  teams: members.map((m, i) => ({
    team_id: i + 1,
    name: `Cap ${i}`,
    captain: { ...member(`Cap ${i}`, 0, "captain"), pick_number: null },
    captain_discord_user_id: String(i),
    members: m,
  })),
  pool: [],
});

describe("upNext", () => {
  test("follows the snake and stops at the last manual pick", () => {
    expect(upNext(view([[], [], []], 4), 5)).toEqual([
      { pick: 5, captain: "Cap 1" },
      { pick: 6, captain: "Cap 0" },
    ]);
  });
});

describe("lastDraftedPick", () => {
  test("skips hand-out picks", () => {
    const made = lastDraftedPick(view([[member("A", 1), member("H", 4, "auto")], [member("B", 2)]], 5));
    expect(made && [made.pick, made.captain, made.member.rsn]).toEqual([2, "Cap 1", "B"]);
  });
});

describe("newDraftedPick", () => {
  const before = view([[member("A", 1)], []], 2);
  const after = view([[member("A", 1)], [member("B", 2)]], 3);
  test.each([
    ["a new captain pick", before, after, 2],
    ["the same view", after, after, null],
    ["the first load", undefined, after, null],
    ["a move with no new pick", after, view([[], [member("A", 1), member("B", 2)]], 3), null],
  ])("%s gives %p", (_label, prev, next, expected) => {
    expect(newDraftedPick(prev, next)?.pick ?? null).toBe(expected);
  });
});
