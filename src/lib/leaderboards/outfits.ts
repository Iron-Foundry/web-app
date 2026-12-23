import type { ArenaCast, CrewFigure } from "@/components/leaderboards/stage/arenaCast";
import type { Board, BoardEntry, TeamMember } from "./boards";

/** The most figures one pillar holds. */
const MOST_CREW = 5;
const PODIUM_PLACES = 3;
const TALLEST = 10;

/** The gear model of each clan rank gem, by gem in lower case. */
export type GearModels = Record<string, string>;

/** The model a player wears on all pages: the gear of their gem, or Sapphire gear without one. Null while no gear is known. */
export function playerOutfit(gear: GearModels | undefined, { rank }: Pick<TeamMember, "rank">): string | null {
  return gear?.[rank?.toLowerCase() ?? ""] ?? gear?.sapphire ?? null;
}

/** The figures of a record. The members with no recorded name come last. */
export function crewOf(entry: BoardEntry, gear: GearModels | undefined): CrewFigure[] {
  const named = (entry.members ?? [entry]).map((member) => ({ model: playerOutfit(gear, member), stone: false }));
  const unnamed = Array.from({ length: entry.missing ?? 0 }, () => ({ model: playerOutfit(gear, { rank: null }), stone: true }));
  return [...named, ...unnamed].slice(0, MOST_CREW);
}

/** Who stands on the arena for a board: its boss or item, and its first three entries. */
export function arenaCast(board: Board, entries: BoardEntry[], gear: GearModels | undefined): ArenaCast {
  return {
    title: board.name,
    subject: board.model ? { model: board.model, floor: board.floor, height: board.height ?? TALLEST } : null,
    platforms: entries.slice(0, PODIUM_PLACES).map((entry) => ({ name: entry.name, crew: crewOf(entry, gear) })),
  };
}
