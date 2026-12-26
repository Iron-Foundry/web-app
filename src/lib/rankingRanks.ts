const NO_RANK = "No Rank";

/** The ranks from the highest one that holds a player down to Rank 1, then No Rank. The API counts all ten ranks, also those the config does not use. */
export function ranksInUse(distribution: Record<string, number>): string[] {
  const numbers = Object.entries(distribution)
    .filter(([rank, count]) => rank !== NO_RANK && count > 0)
    .map(([rank]) => Number(rank.replace("Rank ", "")));
  const highest = Math.max(0, ...numbers);
  return [...Array.from({ length: highest }, (_, i) => `Rank ${highest - i}`), NO_RANK];
}
