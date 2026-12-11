import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { frenzySubmissionsApi } from "@/api/frenzySubmissions";
import { queryKeys } from "@/lib/queryKeys";
import type { MySubmission, MySubmissionBody } from "@/types/frenzySubmission";

function refreshMine(qc: QueryClient, eventId: number): void {
  qc.invalidateQueries({ queryKey: queryKeys.frenzy.mySubmissions(eventId) });
  qc.invalidateQueries({ queryKey: ["frenzy", "active"] });
  qc.invalidateQueries({ queryKey: ["frenzy", "team"] });
}

/** The signed-in player's own submissions for an event. */
export function useMySubmissions(eventId: number | undefined, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.frenzy.mySubmissions(eventId ?? 0),
    queryFn: () => frenzySubmissionsApi.listMine(eventId ?? 0),
    enabled: enabled && (eventId ?? 0) > 0,
  });
}

export function useCreateMySubmission(eventId: number) {
  const qc = useQueryClient();
  return useMutation<MySubmission, Error, MySubmissionBody>({
    mutationFn: (data) => frenzySubmissionsApi.createMine(eventId, data),
    onSuccess: () => refreshMine(qc, eventId),
  });
}

export function useWithdrawMySubmission(eventId: number) {
  const qc = useQueryClient();
  return useMutation<void, Error, number>({
    mutationFn: (submissionId) => frenzySubmissionsApi.withdrawMine(eventId, submissionId),
    onSuccess: () => refreshMine(qc, eventId),
  });
}
