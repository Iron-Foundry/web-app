import { itemImageUrl, itemModelUrl, npcImageUrl, npcModelUrl } from "@/api/osrsAssets";
import type { LeaderboardModels } from "@/api/reference";
import type { BoardArt } from "./boards";
import { BOSS_FIGURE, BOSS_SHELVES, NAMED_MODEL, OTHERS } from "./bossData";

/** OSRSClans has no still of the Great Olm, so the Wiki's image stands in. */
const WIKI_STILL: Record<string, string> = { "Chambers of Xeric": "https://oldschool.runescape.wiki/images/Great_Olm.png" };
const ITEM_HEIGHT = 1.5;

export const NO_ART: BoardArt = { model: null, still: null, drop: 0, floor: 0 };

/** The model and the still of a boss the API finds by name. The address of the model holds the id of the NPC. */
export function namedBossArt(name: string, models: LeaderboardModels | undefined): BoardArt {
  const model = models?.bosses[name] ?? null;
  const npc = model?.match(/\/npcs\/(\d+)/)?.[1];
  return { ...NO_ART, model, still: WIKI_STILL[name] ?? (npc ? npcImageUrl(Number(npc)) : null) };
}

/** The model and the still of a boss metric. */
export function bossArt(metric: string, models: LeaderboardModels | undefined): BoardArt {
  const named = NAMED_MODEL[metric];
  const figure = BOSS_FIGURE[metric];
  if (!figure) return named ? namedBossArt(named, models) : NO_ART;
  const { npc, idle, drop = 0, floor = 0 } = figure;
  const model = named ? namedBossArt(named, models).model : idle ? npcModelUrl(npc, idle) : null;
  return { model, still: npcImageUrl(npc), drop, floor };
}

export function itemArt(id: number): BoardArt {
  return { model: itemModelUrl(id), still: itemImageUrl(id), drop: 0, floor: 0, height: ITEM_HEIGHT };
}

const SHELF_OF = new Map(Object.entries(BOSS_SHELVES).flatMap(([shelf, metrics]) => metrics.map((metric) => [metric, shelf])));

export function bossShelf(metric: string): string {
  return SHELF_OF.get(metric) ?? OTHERS;
}
