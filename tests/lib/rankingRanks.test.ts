import { expect, test } from "bun:test";
import { ranksInUse } from "@/lib/rankingRanks";

const noPlayers = Object.fromEntries(["No Rank", ...Array.from({ length: 10 }, (_, i) => `Rank ${i + 1}`)].map((rank) => [rank, 0]));

test.each([
  ["ten ranks", { ...noPlayers, "Rank 10": 1 }, 11, "Rank 10"],
  ["a gap below the highest", { ...noPlayers, "Rank 3": 4 }, 4, "Rank 3"],
  ["no ranked player", noPlayers, 1, "No Rank"],
])("ranks in use with %s", (_, distribution, count, first) => {
  const ranks = ranksInUse(distribution);
  expect(ranks).toHaveLength(count);
  expect(ranks[0]).toBe(first);
  expect(ranks.at(-1)).toBe("No Rank");
});
