import { useMemo } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { osrsclansApi } from "@/api/osrsclans";
import { referenceApi } from "@/api/reference";
import { casketDrops, CLUE_TIERS, type CasketDrop } from "@/lib/leaderboards/clues";
import { queryKeys } from "@/lib/queryKeys";
import type { EfficiencyKind } from "@/types/reference";

const HOUR = 3_600_000;

export function useEfficiencyRates(kind: EfficiencyKind) {
  return useQuery({
    queryKey: queryKeys.reference.rates(kind),
    queryFn: () => referenceApi.listRates(kind),
    staleTime: 300_000,
  });
}

/** The 3D model addresses of the leaderboard stages. */
export function useLeaderboardModels() {
  return useQuery({
    queryKey: queryKeys.reference.leaderboardModels(),
    queryFn: referenceApi.leaderboardModels,
    staleTime: HOUR,
  });
}

/** What the reward casket of each clue tier shows, by tier. A tier whose rates did not arrive is left out. */
export function useCasketDrops(): Record<string, CasketDrop[]> {
  const rates = useQueries({
    queries: CLUE_TIERS.map(({ tier }) => ({
      queryKey: queryKeys.reference.casketRates(tier),
      queryFn: () => osrsclansApi.casketRates(tier),
      staleTime: HOUR,
    })),
    combine: (results) => results.map(({ data }) => data),
  });
  return useMemo(() => Object.fromEntries(CLUE_TIERS.flatMap(({ tier, known }, i) => {
    const rows = rates[i]?.items;
    return rows ? [[tier, casketDrops(rows, known)]] : [];
  })), [rates]);
}
