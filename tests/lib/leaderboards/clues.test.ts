import { expect, test } from "bun:test";
import type { LootRateRow } from "@/api/osrsclans";
import { casketDrops, clueBoards } from "@/lib/leaderboards/clues";
import type { ClueTier } from "@/types/leaderboard";

const drop = (item_id: number, item_name: string, ge_price: number, chance: number | null = 0.01): LootRateRow =>
  ({ item_id, item_name, ge_price, chance }) as LootRateRow;

test("known drops come before dearer ones", () => {
  const rows = [drop(1, "Coins", 5), drop(2, "Bow", 900), drop(3, "Boots", 100), drop(4, "Unknown rate", 9999, null)];
  expect(casketDrops(rows, ["Boots"]).map(({ name }) => name)).toEqual(["Boots", "Bow", "Coins"]);
});

test("all clues is the last step", () => {
  const tier = (metric: string): ClueTier => ({ metric, display_name: metric, entries: [] });
  expect(clueBoards(["clue_scrolls_all", "clue_scrolls_master", "clue_scrolls_beginner"].map(tier)).map(({ key }) => key))
    .toEqual(["clue_scrolls_beginner", "clue_scrolls_master", "clue_scrolls_all"]);
});
