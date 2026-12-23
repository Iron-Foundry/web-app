import { resolveFilterRank } from "@/lib/leaderboardRanks";
import type { BoardEntry } from "./boards";

interface RankedRow {
  player_name: string;
  clan_rank?: string | null;
  discord_rank?: string | null;
}

/** A name with plain spaces. The API sends some names with a no-break space. */
export function plainName(name: string): string {
  return name.replaceAll("\u00a0", " ");
}

/** The rows of a board, highest first, each player once. A player can come twice, with and without a no-break space. */
export function entriesFrom<T extends RankedRow>(rows: T[], valueOf: (row: T) => number): BoardEntry[] {
  const seen = new Map<string, BoardEntry>();
  const entries = rows.map((row) => ({ name: plainName(row.player_name), rank: resolveFilterRank(row), value: valueOf(row) }));
  for (const entry of entries.sort((a, b) => b.value - a.value)) {
    const key = entry.name.toLowerCase();
    if (!seen.has(key)) seen.set(key, entry);
  }
  return [...seen.values()];
}
