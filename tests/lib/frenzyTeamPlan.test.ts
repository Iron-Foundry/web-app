import { describe, expect, test } from "bun:test";
import {
  entryLabel,
  flagNames,
  flagsBySource,
  moveEntry,
  planChoices,
  removeEntry,
  searchChoices,
} from "@/lib/frenzyTeamPlan";
import type { FrenzyTierData } from "@/types/frenzyTemplate";
import type { PriorityEntry, SourceFlag } from "@/types/frenzyTeamPlan";

const FANG: PriorityEntry = { tier: "Tier 2", source_name: "Zulrah", item_name: "Tanzanite fang" };
const ZULRAH: PriorityEntry = { tier: "Tier 2", source_name: "Zulrah", item_name: null };
const DEMON: PriorityEntry = { tier: "Tier 1", source_name: "Abyssal demon", item_name: null };
const TIERS = {
  "Tier 2": { order: 1, sources: [{ name: "Zulrah", icon_url: "z.webp", items: [{ name: "Tanzanite fang", icon_url: "f.webp" }] }] },
} as unknown as Record<string, FrenzyTierData>;

function flag(rsn: string, source: string, mine = false): SourceFlag {
  return { tier: "Tier 2", source_name: source, rsn, is_mine: mine, flagged_at: "2026-12-12T10:00:00Z" };
}

test("entryLabel names a whole source", () => {
  expect([entryLabel(FANG), entryLabel(ZULRAH)]).toEqual(["Tanzanite fang", "All of Zulrah"]);
});

test("planChoices lists the source before its items", () => {
  expect(planChoices(TIERS).map(entryLabel)).toEqual(["All of Zulrah", "Tanzanite fang"]);
});

test("searchChoices leaves out entries already listed", () => {
  expect(searchChoices(planChoices(TIERS), "zul", [ZULRAH]).map(entryLabel)).toEqual(["Tanzanite fang"]);
  expect(searchChoices(planChoices(TIERS), "  ", [])).toEqual([]);
});

describe("moveEntry", () => {
  test.each([
    ["down", 0, 1, [ZULRAH, FANG, DEMON]],
    ["up", 2, -1, [FANG, DEMON, ZULRAH]],
    ["past the top", 0, -1, [FANG, ZULRAH, DEMON]],
    ["past the end", 2, 1, [FANG, ZULRAH, DEMON]],
  ])("%s", (_name, index, delta, expected) => {
    const list = [FANG, ZULRAH, DEMON];
    expect(moveEntry(list, index, delta)).toEqual(expected);
    expect(list).toEqual([FANG, ZULRAH, DEMON]);
  });
});

test("removeEntry drops one entry", () => {
  expect(removeEntry([FANG, ZULRAH], 0)).toEqual([ZULRAH]);
});

test("flag names group by source and mark the viewer", () => {
  const grouped = flagsBySource([flag("Saltwater", "Zulrah", true), flag("Copper Kid", "Zulrah"), flag("Bea", "Vorkath")]);
  expect(flagNames(grouped.get("Tier 2\u0000Zulrah") ?? [])).toBe("Saltwater (you), Copper Kid");
  expect(grouped.size).toBe(2);
});
