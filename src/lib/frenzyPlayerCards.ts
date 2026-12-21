import { buildTeamColors } from "@/lib/frenzy";
import type { PlayerCard, PlayerCardModels, PlayerCards, PlayerSource, PointsByKind } from "@/types/frenzyPlayerCards";
import type { StageModel } from "@/components/frenzy/players/three/stage";
import type { StageDrop } from "@/components/frenzy/players/three/wisps";

export type KindKey = keyof PointsByKind;

/** One player as a card shows them: their place in the event, team and the page's models. */
export interface PlayerView {
  player: PlayerCard;
  place: number;
  teamName: string;
  colour: string;
  models: PlayerCardModels | null;
}

export const KINDS: { key: KindKey; label: string; colour: string }[] = [
  { key: "items", label: "Items", colour: "var(--mk-blue)" },
  { key: "multipliers", label: "Multipliers", colour: "var(--mk-purple)" },
  { key: "frenzy", label: "Frenzy Bonus", colour: "var(--mk-orange)" },
  { key: "activities", label: "Activities", colour: "var(--mk-teal)" },
  { key: "milestones", label: "Milestones", colour: "var(--mk-green)" },
];

export const GEMS = ["sapphire", "emerald", "ruby", "diamond", "dragonstone", "onyx", "zenyte"] as const;
const FALLBACK_GEAR = "zenyte";
const PLAYER_SCALE = 2;
const BOSS_SCALE: Record<string, number> = { Vardorvis: 2, Nex: 2 };

export function sourceTotal(source: PlayerSource): number {
  return KINDS.reduce((sum, k) => sum + (source.parts[k.key] ?? 0), 0);
}

export function pointsByKind(player: PlayerCard): Record<KindKey, number> {
  const out = { items: 0, multipliers: 0, frenzy: 0, activities: 0, milestones: 0 };
  for (const source of player.sources) {
    for (const k of KINDS) out[k.key] += source.parts[k.key] ?? 0;
  }
  return out;
}

export function cardsOf(player: PlayerCard): PlayerSource[] {
  return player.sources.filter((s) => s.group === "card").sort((a, b) => sourceTotal(b) - sourceTotal(a));
}

export function goalsOf(player: PlayerCard): PlayerSource[] {
  return player.sources.filter((s) => s.group !== "card").sort((a, b) => sourceTotal(b) - sourceTotal(a));
}

/** The card with the most points whose boss has a 3D model. */
export function topBoss(player: PlayerCard, models: PlayerCardModels | null): PlayerSource | null {
  return cardsOf(player).find((c) => models?.bosses[c.name]) ?? null;
}

export function isGem(rank: string | null): boolean {
  return GEMS.some((g) => g === rank);
}

/** The rank whose gear the player wears: a rank that is unknown or not a gem wears Zenyte. */
export function gearRank(rank: string | null): string {
  return rank && isGem(rank) ? rank : FALLBACK_GEAR;
}

export function rankName(rank: string): string {
  return rank.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function bossModel(card: string, models: PlayerCardModels | null): StageModel | null {
  const url = models?.bosses[card];
  return url ? { url, scale: BOSS_SCALE[card] ?? 1 } : null;
}

/** The player's drops as the duel stage draws them. */
export function stageDrops(player: PlayerCard): StageDrop[] {
  return player.drops.map((d) => ({ iconUrl: d.icon_url, dropDenom: d.drop_denom, price: d.price }));
}

/** The player in their rank's gear, facing their top boss. */
export function duelModels(player: PlayerCard, models: PlayerCardModels | null): StageModel[] {
  const gear = models?.gear[gearRank(player.clan_rank)];
  const top = topBoss(player, models);
  const boss = top ? bossModel(top.name, models) : null;
  return [...(gear ? [{ url: gear, scale: PLAYER_SCALE }] : []), ...(boss ? [boss] : [])];
}

/** Each player with a card as a view, in event place order, the team colours by team order. */
export function viewsOf(data: PlayerCards): PlayerView[] {
  const colours = buildTeamColors(data.teams.map((t) => t.name));
  const names = new Map(data.teams.map((t) => [t.slug, t.name]));
  return data.players
    .filter((p) => cardsOf(p).length > 0)
    .map((player, i) => {
      const teamName = names.get(player.team_slug) ?? player.team_slug;
      return { player, place: i + 1, teamName, colour: colours[teamName] ?? "#888", models: data.models };
    });
}

export type PlayerSort = "points" | "name";

/** The views of one team, or of all teams for "all", in the chosen order. */
export function shownViews(views: PlayerView[], team: string, sort: PlayerSort): PlayerView[] {
  const kept = team === "all" ? views : views.filter((v) => v.player.team_slug === team);
  if (sort === "points") return kept;
  return [...kept].sort((a, b) => a.player.rsn.localeCompare(b.player.rsn));
}

export function percentOf(part: number, total: number): number {
  return total > 0 ? Math.round((100 * part) / total) : 0;
}
