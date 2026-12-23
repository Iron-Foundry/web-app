import type { EntryDetail } from "@/types/content";
import type { ClogEntry, RankingResults } from "@/types/leaderboard";
import { buildMetricTabs, fmtCompetitionLabel } from "../lib/competitions";
import type { Card, StageText } from "./cards/card";
import { boardCard, homeCard, type BoardRow } from "./cards/clanCards";
import { bestGains, competitionCard, firstTab, tabMetrics } from "./cards/competitionCards";
import { entryCard, type ContentPageType } from "./cards/entryCard";
import { memberCard } from "./cards/memberCard";
import { podiumLoop } from "./loops";
import type { ClanStats, CompetitionFixture, Participation, PlayerPublic, WomStats } from "./types";
import { fetchJson, HttpError } from "./utils";

const TOP_THREE = 3;
const TOP_FIVE = 5;
const ALL_PLAYERS = 5000;

/** Null and a log line for a source that fails, so the rest of the card still shows. */
async function orNull<T>(answer: Promise<T>): Promise<T | null> {
  try {
    return await answer;
  } catch (error) {
    console.error("[embed] a card source failed:", error);
    return null;
  }
}

/** Null for what the API does not know. Any other failure goes on to the route. */
async function orMissing<T>(answer: Promise<T>): Promise<T | null> {
  try {
    return await answer;
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) return null;
    throw error;
  }
}

export async function loadHomeCard(api: string): Promise<Card> {
  const [wom, stats] = await Promise.all([orNull(fetchJson<WomStats>(`${api}/clan/wom-stats`)), orNull(fetchJson<ClanStats>(`${api}/clan/stats`))]);
  return homeCard(wom, stats);
}

const ranking = (api: string, limit: number): Promise<RankingResults | null> => orNull(fetchJson<RankingResults>(`${api}/ranking/results?limit=${limit}`));

export async function loadBoardCard(name: string, api: string): Promise<Card | null> {
  let rows: BoardRow[] = [];
  let players: number | null = null;
  if (name === "ranking") {
    const results = await ranking(api, TOP_THREE);
    rows = results?.players.map(({ rsn, points }) => ({ name: rsn, value: points })) ?? [];
    players = results?.total ?? null;
  } else if (name === "clog") {
    const logs = await orNull(fetchJson<ClogEntry[]>(`${api}/clan/leaderboards/collection-log`));
    rows = logs?.map(({ player_name, slots }) => ({ name: player_name, value: slots })) ?? [];
  }
  return boardCard(name, rows, players);
}

async function competitions(api: string): Promise<CompetitionFixture[]> {
  const [all, metricMap] = await Promise.all([
    fetchJson<CompetitionFixture[]>(`${api}/clan/competitions`),
    orNull(fetchJson<Record<string, string[]>>(`${api}/clan/competitions/metric-map`)),
  ]);
  return all.map((competition) => ({ ...competition, metrics: metricMap?.[String(competition.id)] ?? [] }));
}

function gains(id: number, metrics: string[], api: string): Promise<Participation[][]> {
  return Promise.all(metrics.map(async (metric) => {
    const params = new URLSearchParams({ metric });
    return (await fetchJson<{ participations: Participation[] }>(`${api}/clan/competitions/${id}/metric-detail?${params}`)).participations;
  }));
}

async function withPlaces(competition: CompetitionFixture, api: string): Promise<Card> {
  if (competition.status === "upcoming") return competitionCard(competition, []);
  const metrics = tabMetrics(firstTab(competition));
  const lists = await orNull(gains(competition.id, metrics, api));
  return competitionCard(competition, bestGains(lists ?? [], metrics[0]!, TOP_THREE));
}

/** The running competition, else the next one. */
export async function loadCurrentCompetitionCard(api: string): Promise<Card> {
  const all = await orNull(competitions(api));
  const current = all?.find(({ status }) => status === "ongoing") ?? all?.find(({ status }) => status === "upcoming");
  return current ? withPlaces(current, api) : competitionCard(null, []);
}

export async function loadCompetitionCard(id: string, api: string): Promise<Card | null> {
  const competition = (await competitions(api)).find((one) => String(one.id) === id);
  return competition ? withPlaces(competition, api) : null;
}

/** The art and the text of the Top 5 download, or null for an unknown competition. */
export async function loadTopFive(id: string, metrics: string[], label: string | undefined, api: string): Promise<{ loop: string; text: StageText } | null> {
  const competition = (await competitions(api)).find((one) => String(one.id) === id);
  if (!competition) return null;
  const metric = metrics[0]!;
  const places = bestGains(await gains(competition.id, metrics, api), metric, TOP_FIVE);
  const { text } = competitionCard(competition, places) as { text: StageText };
  const name = label ?? buildMetricTabs(metrics)[0]?.label ?? fmtCompetitionLabel(metric);
  return { loop: podiumLoop(metric), text: { ...text, kicker: `Top 5, ${name}` } };
}

export async function loadMemberCard(rsn: string, api: string): Promise<Card> {
  const path = `${api}/ranking/player/${encodeURIComponent(rsn)}`;
  const player = await orMissing(fetchJson<PlayerPublic>(path));
  if (!player || player.stats_opt_out) return memberCard(player && { player, clanRank: null, logSlots: null });
  const [profile, results] = await Promise.all([orNull(fetchJson<{ collection_log_slots: number | null }>(`${path}/profile`)), ranking(api, ALL_PLAYERS)]);
  const clanRank = results?.players.find((one) => one.rsn.toLowerCase() === player.rsn.toLowerCase())?.clan_rank ?? null;
  return memberCard({ player, clanRank, logSlots: profile?.collection_log_slots ?? null });
}

export async function loadEntryCard(pageType: ContentPageType, slug: string, api: string): Promise<Card> {
  return entryCard(pageType, await orMissing(fetchJson<EntryDetail>(`${api}/content/${pageType}/entries/by-slug/${encodeURIComponent(slug)}`)));
}
