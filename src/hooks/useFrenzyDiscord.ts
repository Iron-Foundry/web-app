import { useMutation, useQuery, useQueryClient, type UseMutationResult, type UseQueryResult } from "@tanstack/react-query";
import { frenzyDiscordApi, type FrenzyDiscordAction, type FrenzyDiscordStatus } from "@/api/frenzyDiscord";
import { queryKeys } from "@/lib/queryKeys";

export function useFrenzyDiscordStatus(eventId: number): UseQueryResult<FrenzyDiscordStatus> {
  return useQuery({
    queryKey: queryKeys.frenzy.discord(eventId),
    queryFn: () => frenzyDiscordApi.status(eventId),
  });
}

export function useQueueFrenzyDiscord(
  eventId: number,
): UseMutationResult<{ queued: string }, Error, FrenzyDiscordAction> {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (action: FrenzyDiscordAction) => frenzyDiscordApi.queue(eventId, action),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.frenzy.discord(eventId) }),
  });
}

/** A function that re-reads the event's Discord status. */
export function useRefreshDiscordStatus(eventId: number): () => void {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: queryKeys.frenzy.discord(eventId) });
}
