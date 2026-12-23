import type { LeaderboardModels } from "@/api/reference";
import { resolveFilterRank } from "@/lib/leaderboardRanks";
import type { PbEntry } from "@/types/leaderboard";
import { modeOrder, placeOfActivity, sizeBounds } from "./activities";
import type { Board, BoardArt, BoardEntry, BoardMode } from "./boards";
import { bossArt, bossShelf, itemArt, namedBossArt, NO_ART } from "./bossArt";
import { ACTIVITY_ITEM, ACTIVITY_METRIC, ACTIVITY_NAMED, COURSES, PB_SHELVES, QUEST_FIGHTS, QUESTS } from "./activityData";
import { OTHERS } from "./bossData";
import { plainName } from "./entries";
import { bestPerTeam } from "./teamRecords";

interface TimedRow {
  player_name: string;
  time_seconds: number;
  rank: string | null;
}

function artOfActivity(name: string, models: LeaderboardModels | undefined): BoardArt & { shelf: string } {
  const metric = ACTIVITY_METRIC[name];
  if (metric) return { ...bossArt(metric, models), shelf: bossShelf(metric) };
  const named = ACTIVITY_NAMED[name];
  if (named) return { ...namedBossArt(named.boss, models), shelf: named.shelf };
  const item = ACTIVITY_ITEM[name];
  if (item) return { ...itemArt(item), shelf: COURSES };
  return { ...NO_ART, shelf: QUEST_FIGHTS.has(name) ? QUESTS : OTHERS };
}

function bestPerPlayer(rows: TimedRow[]): BoardEntry[] {
  const best = new Map<string, BoardEntry>();
  for (const { player_name, rank, time_seconds } of [...rows].sort((a, b) => a.time_seconds - b.time_seconds)) {
    const name = plainName(player_name);
    if (!best.has(name.toLowerCase())) best.set(name.toLowerCase(), { name, rank, value: time_seconds });
  }
  return [...best.values()];
}

/** The clan rank of each player an entry names alone, by name in lower case. */
export function knownRanks(entries: { player_name: string; clan_rank?: string | null; discord_rank?: string | null }[]): Map<string, string> {
  return new Map(entries.flatMap((entry) => {
    const rank = resolveFilterRank(entry);
    return rank ? [[plainName(entry.player_name).toLowerCase(), rank] as const] : [];
  }));
}

const isAlone = (size: string): boolean => size === "" || size === "Solo";

function byMode(a: BoardMode, b: BoardMode): number {
  return modeOrder(a.mode) - modeOrder(b.mode)
    || a.mode.localeCompare(b.mode)
    || sizeBounds(a.size).least - sizeBounds(b.size).least
    || Number(a.variant !== "Overall") - Number(b.variant !== "Overall");
}

const records = ({ modes }: Board): number => modes.reduce((sum, { entries }) => sum + entries.length, 0);

/** One board for each activity. Its modes, team sizes and time kinds are choices on the board. */
export function personalBestBoards(entries: PbEntry[], rankOf: Map<string, string>, models: LeaderboardModels | undefined): Board[] {
  const found = new Map<string, Map<string, Omit<BoardMode, "entries"> & { rows: TimedRow[] }>>();
  for (const entry of entries) {
    const { board, mode, size } = placeOfActivity(entry.activity);
    const variant = board === "Tombs of Amascut" ? entry.variant : "";
    const modes = found.get(board) ?? new Map();
    found.set(board, modes);
    const key = [mode, size, variant].join("|");
    if (!modes.has(key)) modes.set(key, { mode, size, variant, rows: [] });
    modes.get(key).rows.push({ player_name: entry.player_name, time_seconds: Number(entry.time_seconds), rank: resolveFilterRank(entry) });
  }
  return [...found]
    .map(([name, modes]): Board => ({
      key: name, name, ...artOfActivity(name, models),
      modes: [...modes.values()]
        .map(({ rows, ...mode }) => ({ ...mode, entries: isAlone(mode.size) ? bestPerPlayer(rows) : bestPerTeam(rows, mode.size, rankOf) }))
        .sort(byMode),
    }))
    .sort((a, b) => PB_SHELVES.indexOf(a.shelf) - PB_SHELVES.indexOf(b.shelf) || records(b) - records(a));
}
