import { describe, expect, test } from "bun:test";
import type { StageText } from "@/embed/cards/card";
import { boardCard, homeCard } from "@/embed/cards/clanCards";
import { bestGains, competitionCard, firstTab } from "@/embed/cards/competitionCards";
import { entryCard } from "@/embed/cards/entryCard";
import { memberCard } from "@/embed/cards/memberCard";
import type { CompetitionFixture, PlayerPublic } from "@/embed/types";

const COMPETITION: CompetitionFixture = {
  id: 7, title: "Botw - Zulrah", metric: "zulrah", metrics: ["zulrah"], status: "ongoing",
  startsAt: "2026-11-20T12:00:00Z", endsAt: "2026-11-27T12:00:00Z", participantCount: 415,
};
const PLAYER: PlayerPublic = { rsn: "m\u00a0imik", points: 494692, join_date: "2023-08-05T19:27:31Z", total_loot_value: 353356157, stats_opt_out: false };

const textOf = (card: { text: StageText | "rules" } | null): StageText => card!.text as StageText;

test("home leaves out unknown numbers", () => {
  expect(textOf(homeCard({ member_count: 421, total_ehb: null }, null)).facts).toEqual([{ value: "421", label: "members" }]);
});

test("a board counts each player once", () => {
  const rows = [{ name: "a b", value: 5 }, { name: "a\u00a0b", value: 9 }, { name: "c", value: 1200 }];
  expect(textOf(boardCard("ranking", rows, 697))).toEqual({
    kicker: "Leaderboards, 697 players", title: "Ranking", places: [{ name: "c", value: "1,200" }, { name: "a b", value: "9" }],
  });
});

describe("a competition", () => {
  test("shows its dates and first players", () => {
    const places = [{ name: "Zvediz", value: "+89" }];
    expect(textOf(competitionCard(COMPETITION, places))).toEqual({ kicker: "Competition, 415 players", title: "Botw - Zulrah", line: "20 Nov to 27 Nov", places });
  });

  test.each([
    ["upcoming", "Upcoming competition"],
    ["finished", "Finished competition"],
  ] as const)("names its state when %s", (status, kicker) => {
    expect(textOf(competitionCard({ ...COMPETITION, status, participantCount: 0 }, [])).kicker).toBe(kicker);
  });

  test("names a metric its title leaves out", () => {
    expect(textOf(competitionCard({ ...COMPETITION, title: "Botw" }, [])).line).toBe("Zulrah, 20 Nov to 27 Nov");
  });

  test("ranks a raid over all modes", () => {
    const metrics = ["tombs_of_amascut", "tombs_of_amascut_expert", "yama"];
    expect(firstTab({ ...COMPETITION, metrics })).toMatchObject({ kind: "raid", variants: metrics.slice(0, 2) });
  });

  test("says when none is active", () => {
    expect(competitionCard(null, [])).toMatchObject({ loop: "lake", text: { line: "No active competitions" } });
  });
});

test("gains add up without idle players", () => {
  const lists = [[{ player_name: "a", gained: 2 }, { player_name: "b", gained: 4 }], [{ player_name: "a", gained: 3 }, { player_name: "c", gained: 0 }, { player_name: "d", gained: -1 }]];
  expect(bestGains(lists, "zulrah", 3)).toEqual([{ name: "a", value: "+5" }, { name: "b", value: "+4" }]);
});

describe("a member", () => {
  test("wears the gear of their gem", () => {
    const card = memberCard({ player: PLAYER, clanRank: "onyx", logSlots: 1382 });
    expect(card).toMatchObject({ loop: "player-onyx", text: { kicker: "Member since Aug 2023", title: "m imik" } });
    expect(textOf(card).facts?.map(({ value }) => value)).toEqual(["494,692", "1,382", "353.4M"]);
  });

  test("wears Sapphire without a gem", () => {
    expect(memberCard({ player: PLAYER, clanRank: "myth", logSlots: null }).loop).toBe("player-sapphire");
  });

  test("shows no numbers after opting out", () => {
    const card = memberCard({ player: { ...PLAYER, stats_opt_out: true }, clanRank: "onyx", logSlots: 1382 });
    expect(textOf(card)).toEqual({ kicker: "Member since Aug 2023", title: "m imik", line: "This member has opted out of public stats." });
  });
});

test("an unknown entry says so", () => {
  expect(entryCard("plugin", null)).toEqual({ loop: "lake", text: { kicker: "Plugin", title: "Entry not found" } });
});
