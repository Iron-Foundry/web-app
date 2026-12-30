import { useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/api/client";
import { useCompetitionList, useCompetitionMetricMap } from "@/hooks/useCompetitions";
import { queryKeys } from "@/lib/queryKeys";
import type { Competition } from "@/types/competitions";

export type CompetitionGroups = Record<Competition["status"], Competition[]>;
export const STATES: [status: Competition["status"], label: string][] = [["ongoing", "Ongoing"], ["upcoming", "Upcoming"], ["finished", "Ended"]];
const NONE: string[] = [];

export const postMetrics = (competition_id: number, metrics: string[]): Promise<unknown> => apiFetch("/clan/competitions/metric-map", { method: "POST", body: JSON.stringify({ competition_id, metrics }) });

/** The competitions of each state, the newest first. */
export function useCompetitionGroups(): { groups: CompetitionGroups; isLoading: boolean; isError: boolean } {
  const { data, isLoading, isError } = useCompetitionList();
  const groups = useMemo(() => {
    const sorted = [...(data ?? [])].sort((a, b) => b.startsAt.localeCompare(a.startsAt));
    return Object.fromEntries(STATES.map(([status]) => [status, sorted.filter((one) => one.status === status)])) as CompetitionGroups;
  }, [data]);
  return { groups, isLoading, isError };
}

export function useTrackedMetrics(id: number): { stored: string[]; save: (metrics: string[]) => Promise<unknown>; isSaving: boolean } {
  const client = useQueryClient();
  const { data } = useCompetitionMetricMap();
  const { mutateAsync, isPending } = useMutation({ mutationFn: (metrics: string[]) => postMetrics(id, metrics), onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.competitions.metricMap() }) });
  return { stored: data?.[String(id)] ?? NONE, save: mutateAsync, isSaving: isPending };
}

/** The time that is left, or the time until the start. */
export function timeOf({ status, startsAt, endsAt }: Competition, now = Date.now()): string {
  if (status === "finished") return "Ended";
  const hours = Math.max(0, Math.round((Date.parse(status === "ongoing" ? endsAt : startsAt) - now) / 3_600_000));
  const span = hours >= 24 ? `${Math.floor(hours / 24)}d ${hours % 24}h` : `${hours}h`;
  return status === "ongoing" ? `Ends in ${span}` : `Starts in ${span}`;
}
