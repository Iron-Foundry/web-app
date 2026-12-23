import { describe, expect, test } from "bun:test";
import { NO_ART } from "@/lib/leaderboards/bossArt";
import { boardOfSearched, choicesOf, isOnShelf, nearestMode, openMode, topRows, type Board, type BoardEntry, type BoardMode } from "@/lib/leaderboards/boards";

const entry = (name: string, value: number, rank: string | null = null): BoardEntry => ({ name, value, rank });
const mode = (name: string, size: string, entries: BoardEntry[]): BoardMode => ({ mode: name, size, variant: "", entries });
const board = (key: string, modes: BoardMode[]): Board => ({ key, name: key, shelf: "Raids", ...NO_ART, modes });

const clan = Array.from({ length: 12 }, (_, i) => entry(`Player ${i + 1}`, 100 - i));

describe("top rows", () => {
  test("a searched player keeps their place", () => {
    const rows = topRows(clan, "player 12", false);
    expect(rows).toHaveLength(10);
    expect(rows[9]).toEqual({ entry: clan[11]!, place: 12 });
  });

  test("only equal times share a place", () => {
    const tied = [entry("A", 60), entry("B", 60), entry("C", 61)];
    expect(topRows(tied, "", true).map(({ place }) => place)).toEqual([1, 1, 3]);
    expect(topRows(tied, "", false).map(({ place }) => place)).toEqual([1, 2, 3]);
  });
});

describe("modes", () => {
  const solo = mode("Normal", "Solo", [entry("A", 1, "Ruby")]);
  const trio = mode("Normal", "3", [entry("B", 1), entry("C", 2)]);
  const expert = mode("Expert", "3", [entry("D", 1)]);
  const large = mode("Expert", "24+", [entry("E", 1)]);
  const raid = board("Raid", [trio, solo, expert, large]);

  test("the fullest mode opens first", () => {
    expect(openMode(raid, undefined, null)).toBe(trio);
  });

  test("a filter opens a mode it fits", () => {
    expect(openMode(raid, trio, "Ruby")).toBe(solo);
  });

  test("a new mode keeps the size", () => {
    expect(nearestMode(raid.modes, trio, "mode", "Expert")).toBe(expert);
  });

  test("sizes go from solo up", () => {
    expect(choicesOf(raid.modes, "size")).toEqual(["Solo", "3", "24+"]);
  });

  test("a member search opens their board", () => {
    const other = board("Other", [mode("", "", [{ ...entry("Ann +1", 5), members: [{ name: "Ann", rank: null }, { name: "Bob", rank: null }] }])]);
    expect(boardOfSearched([raid, other], "Raid", new Map(), { rank: null, search: "bob" })?.board.key).toBe("Other");
    expect(boardOfSearched([raid, other], "Raid", new Map(), { rank: null, search: "bo" })).toBeNull();
    expect(isOnShelf(other, { rank: null, search: "bo" })).toBe(true);
    expect(isOnShelf(raid, { rank: null, search: "bo" })).toBe(false);
  });
});
