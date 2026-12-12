import { apiFetch } from "@/api/client";
import type { PlanSource, PriorityEntry, TeamPlan } from "@/types/frenzyTeamPlan";

function flagQuery(source: PlanSource): string {
  return new URLSearchParams({ tier: source.tier, source_name: source.source_name }).toString();
}

export const frenzyTeamPlanApi = {
  getMine: (eventId: number) => apiFetch<TeamPlan>(`/frenzy/events/${eventId}/my-team/plan`),
  savePriorities: (eventId: number, entries: PriorityEntry[]) =>
    apiFetch<TeamPlan>(`/frenzy/events/${eventId}/my-team/priorities`, {
      method: "PUT",
      body: JSON.stringify({ entries }),
    }),
  flag: (eventId: number, source: PlanSource) =>
    apiFetch<void>(`/frenzy/events/${eventId}/my-team/source-flags`, {
      method: "POST",
      body: JSON.stringify(source),
    }),
  unflag: (eventId: number, source: PlanSource) =>
    apiFetch<void>(`/frenzy/events/${eventId}/my-team/source-flags?${flagQuery(source)}`, { method: "DELETE" }),
};
