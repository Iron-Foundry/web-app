import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { frenzyDraftApi } from "@/api/frenzyDraft";
import { frenzySignupsApi } from "@/api/frenzySignups";
import { queryKeys } from "@/lib/queryKeys";
import type { FrenzySignupPatch } from "@/types/frenzy";

/** Refresh every view a staff signup change reaches: the list, the draft, the teams and the public event. */
function refreshSignupViews(qc: QueryClient, eventId: number): void {
  qc.invalidateQueries({ queryKey: queryKeys.frenzy.signups(eventId) });
  qc.invalidateQueries({ queryKey: queryKeys.frenzy.draft(eventId) });
  qc.invalidateQueries({ queryKey: queryKeys.frenzy.event(eventId) });
  qc.invalidateQueries({ queryKey: queryKeys.frenzy.active() });
}

/** The linked RSNs of a signup's member, fetched only while the switcher is open. */
export function useSignupAccounts(eventId: number, signupId: number, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.frenzy.signupAccounts(eventId, signupId),
    queryFn: () => frenzySignupsApi.signupAccounts(eventId, signupId),
    enabled,
  });
}

export function useEditSignup(eventId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ signupId, patch }: { signupId: number; patch: FrenzySignupPatch }) =>
      frenzySignupsApi.editSignup(eventId, signupId, patch),
    onSuccess: () => refreshSignupViews(qc, eventId),
  });
}

export function useDropSignup(eventId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (signupId: number) => frenzySignupsApi.dropSignup(eventId, signupId),
    onSuccess: () => refreshSignupViews(qc, eventId),
  });
}

/** Members who can sub onto a team, fetched only while the picker is open. */
export function useSubCandidates(eventId: number, search: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.frenzy.subCandidates(eventId, search),
    queryFn: () => frenzyDraftApi.subCandidates(eventId, search),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export function useSubIn(eventId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ teamId, discordUserId }: { teamId: number; discordUserId: string }) =>
      frenzyDraftApi.subIn(eventId, teamId, discordUserId),
    onSuccess: (view) => {
      qc.setQueryData(queryKeys.frenzy.draft(eventId), view);
      refreshSignupViews(qc, eventId);
    },
  });
}
