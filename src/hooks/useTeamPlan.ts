import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { frenzyTeamPlanApi } from "@/api/frenzyTeamPlan";
import { queryKeys } from "@/lib/queryKeys";
import type { PlanSource, PriorityEntry, TeamPlan } from "@/types/frenzyTeamPlan";

/** The signed-in player's team plan: the priority list and the members' source flags. */
export function useMyTeamPlan(eventId: number) {
  return useQuery({
    queryKey: queryKeys.frenzy.myTeamPlan(eventId),
    queryFn: () => frenzyTeamPlanApi.getMine(eventId),
  });
}

/** Saves the whole priority list. Only the captain's save succeeds. */
export function useSavePriorities(eventId: number) {
  const qc = useQueryClient();
  return useMutation<TeamPlan, Error, PriorityEntry[]>({
    mutationFn: (entries) => frenzyTeamPlanApi.savePriorities(eventId, entries),
    onSuccess: (plan) => qc.setQueryData(queryKeys.frenzy.myTeamPlan(eventId), plan),
  });
}

/** Sets or clears the player's own flag on a source. */
export function useToggleSourceFlag(eventId: number) {
  const qc = useQueryClient();
  return useMutation<void, Error, { source: PlanSource; flagged: boolean }>({
    mutationFn: ({ source, flagged }) =>
      flagged ? frenzyTeamPlanApi.unflag(eventId, source) : frenzyTeamPlanApi.flag(eventId, source),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.frenzy.myTeamPlan(eventId) }),
  });
}
