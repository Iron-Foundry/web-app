import type { components } from "@/api/schema";

export type CommunityVotes = components["schemas"]["CommunityVotesOut"];
export type VoteCategory = components["schemas"]["CategoryVotesOut"]["category"];
export type VoteCount = components["schemas"]["VoteCountOut"];
