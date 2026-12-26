import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { competitionsApi } from "@/api/competitions";
import { mergeHistories } from "@/components/graph/race";
import { useRankingResults } from "@/hooks/useLeaderboards";
import { buildRaidRows, buildRaidTeamRows, type RaidPlayerRow } from "@/lib/competitionRows";
import { fmtGained, type TabDescriptor } from "@/lib/competitions";
import { rankedMembers } from "@/lib/leaderboards/ranking";
import { plainName } from "@/lib/leaderboards/entries";
import { queryKeys } from "@/lib/queryKeys";
import type { Competition, OvertimePlayerSeries } from "@/types/competitions";

const STALE = 300_000;
const ALL_PLAYERS = 5000;

/** One place of a competition: a player, or a team with its members. */
export interface Standing {
  place: number;
  name: string;
  rank: string | null;
  gained: number;
  /** The value of the metric at the start and the end, added up over the modes of a raid and the members of a team. */
  range: [number, number] | null;
  modes: Record<string, number>;
  members: Standing[] | null;
}

export interface Standings {
  rows: Standing[];
  metrics: string[];
  format: (value: number) => string;
  isTeam: boolean;
  isLoading: boolean;
  hasFailed: boolean;
}

export const metricsOf = (tab: TabDescriptor | undefined): string[] => (!tab ? [] : tab.kind === "raid" ? tab.variants : [tab.metric]);

/** Equal gains share a place, and the next place counts all rows over it: 1, 2, 2, 4. The rows come sorted by gain. */
const withSharedPlaces = (rows: Standing[]): Standing[] => rows.map((row) => ({ ...row, place: rows.findIndex(({ gained }) => gained === row.gained) + 1 }));

const rangeOfAll = (members: Standing[]): [number, number] => members.reduce<[number, number]>(([start, end], { range }) => [start + (range?.[0] ?? 0), end + (range?.[1] ?? 0)], [0, 0]);

export function useStandings(comp: Pick<Competition, "id" | "metric" | "type">, tab: TabDescriptor): Standings {
  const metrics = metricsOf(tab);
  const details = useQueries({ queries: metrics.map((metric) => ({ queryKey: queryKeys.competitions.metricDetail(comp.id, metric), queryFn: () => competitionsApi.getMetricDetail(comp.id, metric), staleTime: STALE, retry: false })) });
  const { data: ranking } = useRankingResults(0, ALL_PLAYERS);
  const loaded = details.map(({ data }) => data);
  const ready = loaded.every(Boolean);

  const rows = useMemo(() => {
    if (!ready) return [];
    const gems = new Map(rankedMembers(ranking?.players ?? []).map(({ rsn, gem }) => [rsn.toLowerCase(), gem]));
    const lists = metrics.map((metric, i) => ({ metric, participations: loaded[i]!.participations }));
    const ranges = new Map<string, [number, number]>();
    for (const { player_name, start, end } of lists.flatMap(({ participations }) => participations)) {
      const [low, high] = ranges.get(player_name) ?? [0, 0];
      ranges.set(player_name, [low + Math.max(0, start), high + Math.max(0, end)]);
    }
    const players = buildRaidRows(lists);
    const standing = ({ rank, player_name, variants, total }: RaidPlayerRow): Standing => {
      const name = plainName(player_name);
      return { place: rank, name, rank: gems.get(name.toLowerCase()) ?? null, gained: total, range: ranges.get(player_name) ?? null, modes: variants, members: null };
    };
    const hasGain = ({ gained }: Standing): boolean => gained > 0;
    if (loaded[0]!.type !== "team") return withSharedPlaces(players.map(standing).filter(hasGain));
    return withSharedPlaces(buildRaidTeamRows(players).map((team) => {
      const members = team.members.map(standing);
      return { place: team.rank, name: team.team_name, rank: null, gained: team.total, range: rangeOfAll(members), modes: team.variants, members: withSharedPlaces(members.filter(hasGain)) };
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, ranking, comp.id, metrics.join()]);

  const metric = metrics[0] ?? comp.metric;
  return {
    rows, metrics, format: (value) => fmtGained(value, metric), isTeam: comp.type === "team",
    isLoading: details.some(({ isLoading }) => isLoading), hasFailed: details.some(({ isError }) => isError),
  };
}

/** The gains over time of a tab, or an empty list where the site holds none. */
export function useSeries(comp: Competition, tab: TabDescriptor): OvertimePlayerSeries[] {
  const metrics = metricsOf(tab);
  const found = useQueries({ queries: metrics.map((metric) => ({ queryKey: queryKeys.competitions.overtime(comp.id, metric, 20), queryFn: () => competitionsApi.getOvertime(comp.id, metric, 20), staleTime: STALE, retry: false })) });
  const key = found.map(({ dataUpdatedAt }) => dataUpdatedAt).join();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => {
    const lists = found.map(({ data }) => (data?.series ?? []).map(({ player_name, history }) => ({ player_name: plainName(player_name), history: history.map((point, i) => (i ? point : { ...point, value: 0 })) })));
    return lists.length > 1 ? mergeHistories(lists) : lists[0] ?? [];
  }, [key, comp.id, metrics.join()]);
}
