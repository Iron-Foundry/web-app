import { describe, expect, test } from "bun:test";
import { teammates } from "@/lib/frenzyCredit";
import type { FrenzySignupOut } from "@/types/frenzy";

function signup(id: number, rsn: string, teamId: number | null, discord: string | null = null): FrenzySignupOut {
  return {
    id,
    team_id: teamId,
    wants_captain: false,
    discord_user_id: String(900_000 + id),
    discord_username: discord,
    account_id: null,
    rsn,
    signed_up_at: "2026-12-01T12:00:00Z",
  };
}

const SIGNUPS = [
  signup(1, "Saltwater", 1, "saltwater"),
  signup(2, "Iron Ada", 1, "ada.irn"),
  signup(3, "Gim Tobi", 2, "tobi"),
  signup(4, "Lumby Lad", null, "lad"),
];

describe("teammates", () => {
  test.each([
    ["", ["Iron Ada", "Saltwater"]],
    ["ADA", ["Iron Ada"]],
    ["salt", ["Saltwater"]],
    ["tobi", []],
  ])("query %p lists only the team", (query, names) => {
    expect(teammates(SIGNUPS, 1, query).map((s) => s.rsn)).toEqual(names);
  });
});
