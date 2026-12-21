import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { frenzyVotesApi } from "@/api/frenzyVotes";
import { queryKeys } from "@/lib/queryKeys";
import type { VoteCategory } from "@/types/frenzyVotes";

// The counts refresh when the page comes back into focus and after the reader's own vote:
// the motion rules allow no auto-poll.
export function useCommunityVotes() {
  return useQuery({
    queryKey: queryKeys.frenzy.communityVotes(),
    queryFn: frenzyVotesApi.getVotes,
    refetchOnWindowFocus: true,
  });
}

function useVoteChange<T>(change: (input: T) => Promise<void>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: () => void qc.invalidateQueries({ queryKey: queryKeys.frenzy.communityVotes() }),
  });
}

export function useCastVote() {
  return useVoteChange(({ category, rsn }: { category: VoteCategory; rsn: string }) =>
    frenzyVotesApi.castVote(category, rsn),
  );
}

export function useWithdrawVote() {
  return useVoteChange((category: VoteCategory) => frenzyVotesApi.withdrawVote(category));
}
