import { describe, expect, test } from "bun:test";
import { barShare, countsOf, pickable } from "@/lib/frenzyVotes";
import type { CommunityVotes } from "@/types/frenzyVotes";

const NAMES = ["Iron Ada", "Iron Bo", "Mild Cy"];

describe("community votes", () => {
  test.each([
    ["iron ada", "", ["Iron Bo", "Mild Cy"]],
    [null, "iron", ["Iron Ada", "Iron Bo"]],
    ["Iron Bo", " CY ", ["Mild Cy"]],
  ])("voter %p searching %p may pick %p", (voter, search, names) => {
    expect(pickable(NAMES, voter, search)).toEqual(names);
  });

  test.each([
    [3, 6, 50],
    [6, 6, 100],
    [0, 0, 0],
  ])("%p of top %p fills %p percent", (votes, top, share) => {
    expect(barShare(votes, top)).toBe(share);
  });

  test("a category with no votes has no counts", () => {
    const votes: CommunityVotes = { categories: [], voter_rsn: null, mine: {} };
    expect(countsOf(votes, "best_vibe")).toEqual([]);
  });
});
