import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { frenzyApi } from "@/api/frenzy";
import type { LeaderboardModels } from "@/api/reference";
import { usePlayerCards } from "@/hooks/useFrenzy";
import { useLeaderboardModels } from "@/hooks/useReference";
import { calcItemPoints, cardPoints, isMultiplierUnlocked, itemCountsByName } from "@/lib/frenzy";
import { cardFactor, cardState, isFrenzyCard, itemKey, itemState, orderedTiers, STATE_TEXT, type ProgressState } from "@/lib/frenzyCard";
import { roundHalfUp } from "@/lib/frenzyPoints";
import { bossArt, namedBossArt } from "@/lib/leaderboards/bossArt";
import type { BoardArt } from "@/lib/leaderboards/boards";
import { queryKeys } from "@/lib/queryKeys";
import type { FrenzyBoard, FrenzyTeamDetail, FrenzyTeamSummary } from "@/types/frenzy";
import type { FrenzyItem, FrenzySource } from "@/types/frenzyTemplate";

/** One card of the board with the progress of one team. */
export interface CardView {
  key: string;
  tier: string;
  source: FrenzySource;
  /** The copies the team holds of each item, in the order of the card. */
  held: number[];
  /** How many items have their needed copies. */
  done: number;
  points: number;
  factor: number;
  isFrenzy: boolean;
  state: ProgressState;
}

export interface TierView {
  name: string;
  icon?: string;
  cards: CardView[];
}

/** One item of a card with all of its figures. `value` is the points of one copy. */
export interface ItemView {
  item: FrenzyItem;
  value: number;
  need: number;
  held: number;
  earned: number;
  tone: string;
}

export interface TeamSheet {
  team: FrenzyTeamSummary;
  cards: Map<string, CardView>;
}

export const whole = (value: number): string => Math.floor(value).toLocaleString();

/** The board by tier, in the staff order. Without progress all counts are 0. */
export function tiersOf(board: FrenzyBoard, progress: Record<string, number> = {}): TierView[] {
  const counts = itemCountsByName(board.tiers, progress);
  const unlocked = board.multipliers.filter((one) => isMultiplierUnlocked(one, counts));
  return orderedTiers(board.tiers).map(([tier, { sources, icon_url }]) => ({
    name: tier, icon: icon_url,
    cards: sources.map((source) => {
      const held = source.items.map((item) => progress[itemKey(tier, source.name, item.name)] ?? 0);
      const states = source.items.map((item, i) => itemState(item, held[i]!));
      const factor = cardFactor(source.name, unlocked);
      return { key: `${tier}.${source.name}`, tier, source, held, factor, done: states.filter((one) => one !== "none").length, points: cardPoints(tier, source, progress, factor), isFrenzy: isFrenzyCard(tier, source, progress), state: cardState(states) };
    }),
  }));
}

export const itemsOf = (card: CardView): ItemView[] => card.source.items.map((item, i) => {
  const held = card.held[i] ?? 0;
  return { item, value: roundHalfUp(item.points), need: item.required + Math.max(0, item.duplicate_required), held, earned: calcItemPoints(item, held), tone: STATE_TEXT[itemState(item, held)] };
});

/** The points of each team on some cards. */
export const pointsOf = (cards: CardView[], sheets: TeamSheet[]): number[] => sheets.map((sheet) => cards.reduce((sum, { key }) => sum + (sheet.cards.get(key)?.points ?? 0), 0));

/** The same item on the card of each team. */
export const teamItems = (card: CardView, index: number, sheets: TeamSheet[]): ItemView[] => sheets.map((sheet) => itemsOf(sheet.cards.get(card.key) ?? card)[index]!);

export function tierCount({ cards }: TierView, hasTeam: boolean): string {
  const items = cards.reduce((sum, { held }) => sum + held.length, 0);
  if (!hasTeam) return `${items} items`;
  return `${cards.reduce((sum, { done }) => sum + done, 0)}/${items} items · ${whole(cards.reduce((sum, { points }) => sum + points, 0))} pts`;
}

/** The cards that hold more bosses, or carry another name than the metric of their boss. */
const METRIC: Record<string, string> = {
  "Vet'ion and Calvar'ion": "vetion", "Venenatis and Spindel": "venenatis", "Callisto and Artio": "callisto", "The Nightmare": "nightmare",
  "Moons of Peril": "lunar_chests", "Fortis Colosseum": "sol_heredit", "Royal Titans": "the_royal_titans", "Dagannoth Kings": "dagannoth_rex",
};
const metricOf = (name: string): string => METRIC[name] ?? name.toLowerCase().replaceAll("'", "").replace(/[^a-z0-9]+/g, "_");

/** The model and the still of the boss of a card. */
export function useCardArt(): (name: string) => BoardArt {
  const { data: boards } = useLeaderboardModels();
  const { data: players } = usePlayerCards();
  return useMemo(() => {
    const models = { bosses: { ...players?.models?.bosses, ...boards?.bosses }, gear: boards?.gear ?? {} } as LeaderboardModels;
    return (name) => {
      const art = bossArt(metricOf(name), models);
      return art.still ? art : namedBossArt(name, models);
    };
  }, [boards, players]);
}

const sheetOf = (team: FrenzyTeamSummary, { template, progress }: FrenzyTeamDetail): TeamSheet => ({ team, cards: new Map(tiersOf(template, progress.item_progress).flatMap(({ cards }) => cards).map((card) => [card.key, card])) });

/** The progress of all teams, best team first. Null until all of them are loaded. */
export function useTeamSheets(teams: FrenzyTeamSummary[]): { sheets: TeamSheet[] | null; isError: boolean } {
  const found = useQueries({ queries: teams.map(({ slug }) => ({ queryKey: queryKeys.frenzy.team(slug), queryFn: () => frenzyApi.getTeamDetail(slug), staleTime: 300_000 })) });
  const key = found.map(({ dataUpdatedAt }) => dataUpdatedAt).join();
  const sheets = useMemo(() => {
    if (found.some(({ data }) => !data)) return null;
    return teams.map((team, i) => sheetOf(team, found[i]!.data!)).sort((a, b) => b.team.total_points - a.team.total_points);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, teams]);
  return { sheets, isError: found.some(({ isError, data }) => isError && !data) };
}
