import { itemImageUrl, itemModelUrl } from "@/api/osrsAssets";
import type { LeaderboardModels } from "@/api/reference";
import { bossArt, NO_ART } from "@/lib/leaderboards/bossArt";
import type { BoardArt } from "@/lib/leaderboards/boards";

/** The cape that stands for a skill, and the Infernal cape for the hours of bossing. */
const CAPE: Record<string, number> = {
  overall: 13342, attack: 9747, strength: 9750, defence: 9753, ranged: 9756, prayer: 9759, magic: 9762, runecrafting: 9765, hitpoints: 9768,
  agility: 9771, herblore: 9774, thieving: 9777, crafting: 9780, fletching: 9783, slayer: 9786, construction: 9789, mining: 9792, smithing: 9795,
  fishing: 9798, cooking: 9801, firemaking: 9804, woodcutting: 9807, farming: 9810, hunter: 9948, sailing: 31288, ehp: 13342, ehb: 21295,
};
const CAPE_HEIGHT = 2.6;

const itemOnStage = (id: number): BoardArt => ({ ...NO_ART, model: itemModelUrl(id), still: itemImageUrl(id), height: CAPE_HEIGHT });

/** What stands for a metric: its boss, or its cape. */
export function metricArt(metric: string, models: LeaderboardModels | undefined): BoardArt {
  const cape = CAPE[metric];
  return cape ? itemOnStage(cape) : bossArt(metric, models);
}
