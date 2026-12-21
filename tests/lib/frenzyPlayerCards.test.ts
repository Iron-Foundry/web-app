import { describe, expect, test } from "bun:test";
import { duelModels, gearRank, pointsByKind, topBoss } from "@/lib/frenzyPlayerCards";
import { statRows } from "@/lib/frenzyPlayerStats";
import type { PlayerCard, PlayerCardModels, PlayerStats } from "@/types/frenzyPlayerCards";

const NONE = { items: 0, multipliers: 0, frenzy: 0, activities: 0, milestones: 0 };
const MODELS: PlayerCardModels = {
  bosses: { Vorkath: "https://osrsclans.cc/vorkath.glb", "Wintertodt": null },
  gear: { ruby: "https://osrsclans.cc/ruby.glb", zenyte: "https://osrsclans.cc/zenyte.glb" },
};

function player(rank: string | null): PlayerCard {
  return {
    rsn: "Iron Ada",
    team_slug: "anvil",
    clan_rank: rank,
    total: 380,
    stats: null,
    drops: [],
    sources: [
      { name: "Wintertodt", group: "card", parts: { ...NONE, items: 300 } },
      { name: "Vorkath", group: "card", parts: { ...NONE, items: 50, frenzy: 10 } },
      { name: "Total level", group: "milestone", parts: { ...NONE, milestones: 20 } },
    ],
  };
}

function stats(ratio: number | null, ehb: number): PlayerStats {
  return {
    days: [{ day: "2026-12-11", points: 10, ehb: 1, ehp: 0 }],
    event: { ehb, ehp: 0, xp: 0 },
    account: { type: "ironman", level: 2277, xp: 1, ehb: 1, ehp: 1 },
    cards: [],
    luck: { drops: 1, expected: 2, ratio },
    points_per_ehb: null,
  };
}

describe("player cards", () => {
  test("points add up by kind", () => {
    expect(pointsByKind(player(null))).toEqual({ ...NONE, items: 350, frenzy: 10, milestones: 20 });
  });

  test("top boss skips a card without a model", () => {
    expect(topBoss(player(null), MODELS)?.name).toBe("Vorkath");
  });

  test.each([
    ["ruby", "ruby"],
    ["deputy_owner", "zenyte"],
    [null, "zenyte"],
  ])("rank %p wears %p gear", (rank, gear) => {
    expect(gearRank(rank)).toBe(gear);
    expect(duelModels(player(rank), MODELS)[0]?.url).toBe(MODELS.gear[gear]);
  });
});

describe("stat rows", () => {
  test("luck marks extremes only among several", () => {
    const luck = (all: PlayerStats[]): string[] =>
      statRows(all).find((r) => r.label === "Card drops")?.cells.map((c) => c.value) ?? [];
    expect(luck([stats(0.5, 1)])).toEqual(["1 of 2.0 expected (0.50x)"]);
    expect(luck([stats(0.5, 1), stats(1.5, 2), stats(null, 3)])).toEqual([
      "1 of 2.0 expected (0.50x) · Driest",
      "1 of 2.0 expected (1.50x) · Luckiest",
      "-",
    ]);
  });
});
