/** The boards of the leaderboard pages: which entries show, in which place, and which mode is open. */

export interface TeamMember {
  name: string;
  rank: string | null;
}

/** One record. A team record holds its members, and how many of them have no recorded name. */
export interface BoardEntry extends TeamMember {
  value: number;
  members?: TeamMember[];
  missing?: number;
}

export interface BoardMode {
  mode: string;
  size: string;
  variant: string;
  entries: BoardEntry[];
}

export interface BoardArt {
  model: string | null;
  still: string | null;
  /** The empty space under the figure in the still, as a share in percent. */
  drop: number;
  /** The share of its height that hangs under the body, where a floor is raised for it. */
  floor: number;
  /** The most the model may stand, for an item. */
  height?: number;
}

export interface Board extends BoardArt {
  key: string;
  name: string;
  shelf: string;
  modes: BoardMode[];
}

export interface BoardFilter {
  rank: string | null;
  /** Trimmed and in lower case. */
  search: string;
}

export type ModeKey = "mode" | "size" | "variant";
export const MODE_KEYS: ModeKey[] = ["mode", "size", "variant"];
export const TOP = 10;

export interface PlacedEntry {
  entry: BoardEntry;
  place: number;
}

export const membersOf = (entry: BoardEntry): TeamMember[] => entry.members ?? [entry];

export function passesRank(entry: BoardEntry, rank: string | null): boolean {
  return rank === null || membersOf(entry).some((member) => member.rank === rank);
}

export function isNamed(name: string, search: string): boolean {
  return search !== "" && name.toLowerCase() === search;
}

export function isSearched(entry: BoardEntry, search: string): boolean {
  return membersOf(entry).some(({ name }) => isNamed(name, search));
}

export function entriesOf(mode: BoardMode, rank: string | null): BoardEntry[] {
  return mode.entries.filter((entry) => passesRank(entry, rank));
}

/** The place of an entry. Equal times share a place, and equal counts do not. */
export function placeOf(entries: BoardEntry[], index: number, sharesPlaces: boolean): number {
  const value = entries[index]?.value;
  return (sharesPlaces ? entries.findIndex((entry) => entry.value === value) : index) + 1;
}

/** The first rows of a board. A searched player from further down takes the last row, in their true place. */
export function topRows(entries: BoardEntry[], search: string, sharesPlaces: boolean): PlacedEntry[] {
  const rows = entries.slice(0, TOP).map((entry, i) => ({ entry, place: placeOf(entries, i, sharesPlaces) }));
  const at = entries.findIndex((entry) => isSearched(entry, search));
  if (at >= TOP) rows[TOP - 1] = { entry: entries[at]!, place: placeOf(entries, at, sharesPlaces) };
  return rows;
}

function fullest(modes: BoardMode[]): BoardMode {
  return modes.reduce((most, mode) => (mode.entries.length > most.entries.length ? mode : most));
}

/** The mode a board shows: the picked one, else the fullest one, else the first with an entry under the filter. */
export function openMode({ modes }: Board, picked: BoardMode | undefined, rank: string | null): BoardMode {
  const mode = picked ?? fullest(modes);
  if (entriesOf(mode, rank).length) return mode;
  return modes.find((other) => entriesOf(other, rank).length) ?? mode;
}

/** The closest mode that has the pressed value. The other choices stay where they can. */
export function nearestMode(modes: BoardMode[], from: BoardMode, key: ModeKey, value: string): BoardMode {
  const kept = (mode: BoardMode): number => MODE_KEYS.filter((other) => other !== key && mode[other] === from[other]).length;
  const found = modes.filter((mode) => mode[key] === value);
  return found.length ? found.reduce((best, mode) => (kept(mode) > kept(best) ? mode : best)) : from;
}

const sizeOrder = (size: string): number => (size === "Solo" ? 1 : parseInt(size, 10) || 0);

/** The values a reader can choose for one key of a board, or none when there is no choice. */
export function choicesOf(modes: BoardMode[], key: ModeKey): string[] {
  const values = [...new Set(modes.map((mode) => mode[key]))];
  if (values.length < 2) return [];
  return key === "size" ? values.sort((a, b) => sizeOrder(a) - sizeOrder(b)) : values;
}

/** Whether a board shows on its shelf: its name or one of its players matches, and the filter leaves it an entry. */
export function isOnShelf(board: Board, { rank, search }: BoardFilter): boolean {
  if (!board.modes.some((mode) => entriesOf(mode, rank).length)) return false;
  if (!search || board.name.toLowerCase().includes(search)) return true;
  return board.modes.some((mode) => mode.entries.some((entry) => membersOf(entry).some(({ name }) => name.toLowerCase().includes(search))));
}

/** The board and mode a searched player is on, first on the open board. Null when the search is no full name. */
export function boardOfSearched(boards: Board[], openKey: string, picks: Map<string, BoardMode>, { rank, search }: BoardFilter): { board: Board; mode: BoardMode } | null {
  if (!search) return null;
  const open = boards.filter(({ key }) => key === openKey);
  for (const board of [...open, ...boards]) {
    const modes = [openMode(board, picks.get(board.key), rank), ...board.modes];
    const mode = modes.find((m) => entriesOf(m, rank).some((entry) => isSearched(entry, search)));
    if (mode) return { board, mode };
  }
  return null;
}

/** How many entries each rank is in. */
export function rankCounts(entries: BoardEntry[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const entry of entries) {
    for (const rank of new Set(membersOf(entry).map((member) => member.rank))) if (rank) counts[rank] = (counts[rank] ?? 0) + 1;
  }
  return counts;
}

export const allEntries = (boards: Board[]): BoardEntry[] => boards.flatMap(({ modes }) => modes.flatMap(({ entries }) => entries));
