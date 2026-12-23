import type { LeaderboardModels } from "@/api/reference";
import type { KcBoss } from "@/types/leaderboard";
import type { Board } from "./boards";
import { bossArt, bossShelf } from "./bossArt";
import { BOSS_SHELVES } from "./bossData";
import { entriesFrom } from "./entries";

const total = ({ modes }: Board): number => modes.reduce((sum, mode) => sum + mode.entries.reduce((kills, { value }) => kills + value, 0), 0);

/** One board for each boss with a kill, by shelf and then by the kills of the clan. */
export function killcountBoards(bosses: KcBoss[], models: LeaderboardModels | undefined): Board[] {
  const order = Object.keys(BOSS_SHELVES);
  return bosses
    .map((boss): Board => ({
      key: boss.metric, name: boss.display_name, shelf: bossShelf(boss.metric), ...bossArt(boss.metric, models),
      modes: [{ mode: "", size: "", variant: "", entries: entriesFrom(boss.entries, ({ kills }) => kills) }],
    }))
    .filter(({ modes }) => modes.some(({ entries }) => entries.length))
    .sort((a, b) => order.indexOf(a.shelf) - order.indexOf(b.shelf) || total(b) - total(a));
}
