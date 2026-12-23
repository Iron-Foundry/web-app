import { existsSync } from "fs";
import { join } from "path";
import { SAME_BOSS } from "./bosses";
import type { Gif } from "./gif/gifFile";
import { openLoop } from "./gif/loopFile";

/** The baked loops, one file each. `bun run bake-link-cards` draws them. */
const FOLDER = join(import.meta.dir, "loops");
const GEMS = new Set(["sapphire", "emerald", "ruby", "diamond", "dragonstone", "onyx", "zenyte"]);

const loopPath = (name: string): string => join(FOLDER, `${name}.loop`);

export async function readLoop(name: string): Promise<Gif> {
  return openLoop(await Bun.file(loopPath(name)).bytes());
}

/** The podium in front of the boss of a metric. A skill or a boss without a loop has the podium alone. */
export function podiumLoop(metric: string): string {
  const name = `boss-${SAME_BOSS[metric] ?? metric}`;
  return existsSync(loopPath(name)) ? name : "podium";
}

/** A player in the gear of their clan rank. A player without a gem wears the Sapphire gear. */
export function playerLoop(clanRank: string | null | undefined): string {
  const gem = clanRank?.toLowerCase() ?? "";
  return `player-${GEMS.has(gem) ? gem : "sapphire"}`;
}
