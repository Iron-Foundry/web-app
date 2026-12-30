import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { frenzySubmissionsApi, type SubmissionFilters, type SubmissionReview } from "@/api/frenzySubmissions";
import { queryKeys } from "@/lib/queryKeys";

export type { SubmissionFilters } from "@/api/frenzySubmissions";

const STALE_5M = 1000 * 60 * 5;

/** Every cached list of the event, whatever its filters: the prefix of each list key. */
function submissionLists(eventId: number): readonly unknown[] {
  return queryKeys.frenzy.submissions(eventId).slice(0, 3);
}

const PAGE_SIZE = 50;

/** The submissions of an event that match the filters, 50 at a time. */
export function useSubmissions(eventId: number, filters: SubmissionFilters) {
  return useInfiniteQuery({
    queryKey: queryKeys.frenzy.submissions(eventId, JSON.stringify(filters)),
    queryFn: ({ pageParam }) => frenzySubmissionsApi.listSubmissions(eventId, { ...filters, limit: PAGE_SIZE, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: ({ offset, total }) => (offset + PAGE_SIZE < total ? offset + PAGE_SIZE : undefined),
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
