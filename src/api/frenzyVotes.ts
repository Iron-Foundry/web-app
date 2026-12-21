import { apiFetch } from "@/api/client";
import type { CommunityVotes, VoteCategory } from "@/types/frenzyVotes";

/** The Community Votes of the running frenzy event. */
export const frenzyVotesApi = {
  getVotes: () => apiFetch<CommunityVotes>("/frenzy/active/votes"),
  castVote: (category: VoteCategory, rsn: string) =>
    apiFetch<void>(`/frenzy/active/votes/${category}`, { method: "PUT", body: JSON.stringify({ rsn }) }),
  withdrawVote: (category: VoteCategory) =>
    apiFetch<void>(`/frenzy/active/votes/${category}`, { method: "DELETE" }),
};
