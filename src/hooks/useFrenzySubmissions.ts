import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { frenzySubmissionsApi, type SubmissionFilters, type SubmissionReview } from "@/api/frenzySubmissions";
import { queryKeys } from "@/lib/queryKeys";

export type { SubmissionFilters } from "@/api/frenzySubmissions";

const STALE_5M = 1000 * 60 * 5;

/** Every cached list of the event, whatever its filters: the prefix of each list key. */
function submissionLists(eventId: number): readonly unknown[] {
  return queryKeys.frenzy.submissions(eventId).slice(0, 3);
}

export function useSubmissions(eventId: number, params?: SubmissionFilters) {
  const paramsKey = JSON.stringify(params ?? {});
  return useQuery({
    queryKey: queryKeys.frenzy.submissions(eventId, paramsKey),
    queryFn: () => frenzySubmissionsApi.listSubmissions(eventId, params),
    staleTime: STALE_5M,
    enabled: eventId > 0,
  });
}

export function usePatchSubmission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      eventId,
      submissionId,
      data,
    }: {
      eventId: number;
      submissionId: number;
      data: SubmissionReview;
    }) => frenzySubmissionsApi.patchSubmission(eventId, submissionId, data),
    onSuccess: (_result, { eventId }) => {
      qc.invalidateQueries({ queryKey: submissionLists(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.frenzy.active() });
    },
  });
}

export function useCreditSubmission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ eventId, submissionId, signupId }: { eventId: number; submissionId: number; signupId: number }) =>
      frenzySubmissionsApi.creditSubmission(eventId, submissionId, signupId),
    onSuccess: (_result, { eventId }) => {
      qc.invalidateQueries({ queryKey: submissionLists(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.frenzy.active() });
    },
  });
}

export function useDeleteSubmission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      eventId,
      submissionId,
    }: {
      eventId: number;
      submissionId: number;
    }) => frenzySubmissionsApi.deleteSubmission(eventId, submissionId),
    onSuccess: (_result, { eventId }) => {
      qc.invalidateQueries({ queryKey: submissionLists(eventId) });
      qc.invalidateQueries({ queryKey: queryKeys.frenzy.active() });
    },
  });
}
