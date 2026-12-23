import { apiFetch } from "@/api/client";
import type { components } from "@/api/schema";
import type { EfficiencyKind, EfficiencyRate } from "@/types/reference";

export type LeaderboardModels = components["schemas"]["LeaderboardModels"];

export const referenceApi = {
  listRates: (kind?: EfficiencyKind) =>
    apiFetch<EfficiencyRate[]>(`/reference/rates${kind ? `?kind=${kind}` : ""}`),
  leaderboardModels: () => apiFetch<LeaderboardModels>("/reference/leaderboard-models"),
};
