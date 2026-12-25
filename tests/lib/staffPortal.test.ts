import { describe, expect, test } from "bun:test";
import { referralRows } from "@/components/staff/Overview";
import type { ReferralMember } from "@/components/staff/portalTypes";
import { sortEntries, type BriefEntry } from "@/components/staff/sortEntries";
import { splitMatches } from "@/components/staff/tickets/matches";

describe("splitMatches", () => {
  test.each([
    ["Rank up, RANK now", "rank", ["Rank", "RANK"]],
    ["Is 1+1 (two)?", "1+1 (", ["1+1 ("]],
    ["No such word", "ticket", []],
    ["All of it", "", []],
  ])("marks the search in %p", (text, search, found) => {
    const parts = splitMatches(text, search);
    expect(parts.filter(({ isMatch }) => isMatch).map((part) => part.text)).toEqual(found);
    expect(parts.map((part) => part.text).join("")).toBe(text);
  });
});

describe("sortEntries", () => {
  const groups = [{ value: "open", label: "Open" }, { value: "closed", label: "Closed" }];
  const entries: BriefEntry[] = [
    { id: "a", title: "Join", sortName: "10", brief: "Zed", group: "closed" },
    { id: "b", title: "Rank", sortName: "9", brief: "Ann", group: "open" },
  ];
  test.each([[0, "b,a"], [1, "b,a"], [2, "b,a"]])("column %p rises", (by, order) => {
    expect(sortEntries(entries, groups, { by, isUp: true }).map(({ id }) => id).join()).toBe(order);
  });
  test("no sort keeps the order", () => {
    expect(sortEntries(entries, groups, null)).toBe(entries);
  });
});

describe("referralRows", () => {
  const member = (rsn: string, referral_source: string | null, referral_detail: string | null = null): ReferralMember => ({ discord_user_id: rsn, discord_username: rsn, discord_avatar_url: null, rsn, referral_source, referral_detail, join_date: null, created_at: null });
  const members = [member("One", "recruited_by", "Zed"), member("Two", null), member("Three", "recruited_by", "Ann"), member("Four", "reddit")];
  test.each([
    ["All", "", ["One", "Two", "Three", "Four"]],
    ["Unanswered", "", ["Two"]],
    ["recruited_by", "", ["Three", "One"]],
    ["All", "reddit", ["Four"]],
  ])("source %p with text %p", (source, text, names) => {
    expect(referralRows(members, source, text).map(({ rsn }) => rsn!)).toEqual(names);
  });
});
