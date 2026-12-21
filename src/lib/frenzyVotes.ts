import type { CommunityVotes, VoteCategory, VoteCount } from "@/types/frenzyVotes";

/** The Community Votes categories in the operator's words, in their order on the page. */
export const VOTE_CATEGORIES: { key: VoteCategory; label: string }[] = [
  { key: "luckiest_spoon", label: "Luckiest Spoon" },
  { key: "rate_champion", label: "5x Rate Champion" },
  { key: "hardest_grinder", label: "Hardest Grinder" },
  { key: "best_vibe", label: "Best Vibe" },
];

/** A category's counts, the most votes first (the API's order). */
export function countsOf(votes: CommunityVotes, category: VoteCategory): VoteCount[] {
  return votes.categories.find((c) => c.category === category)?.counts ?? [];
}

/** The players a voter may pick: all but the voter, filtered by name, in their own order. */
export function pickable(names: string[], voter: string | null, search: string): string[] {
  const self = voter?.toLowerCase();
  const query = search.trim().toLowerCase();
  return names.filter((n) => n.toLowerCase() !== self && n.toLowerCase().includes(query));
}

/** A count's bar length against the category's top count, 0 to 100. */
export function barShare(votes: number, top: number): number {
  return top > 0 ? Math.round((votes / top) * 100) : 0;
}
