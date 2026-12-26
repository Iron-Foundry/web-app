import type { ClanStats, WomStats } from "../types";
import { knownFacts, plainName, shortNumber, type Card, type Place } from "./card";

export function homeCard(wom: WomStats | null, stats: ClanStats | null): Card {
  return {
    loop: "home",
    text: {
      kicker: "OSRS Ironman clan", title: "Iron Foundry",
      facts: knownFacts([[wom?.member_count, "members"], [stats?.total_gp, "loot value"], [wom?.total_ehb, "total EHB"]]),
    },
  };
}

export const RULES_CARD: Card = { loop: "rules", text: "rules" };

/** The pages with a title and no numbers. The first part of a path picks its page. */
const PAGES: Record<string, { title: string; loop: string }> = {
  about: { title: "About Us", loop: "home" },
  staff: { title: "Our Team", loop: "home" },
  members: { title: "Members Area", loop: "home" },
  calendar: { title: "Clan Calendar", loop: "home" },
  parties: { title: "Active Parties", loop: "home" },
  feedback: { title: "Feedback Board", loop: "lake" },
  resources: { title: "Guides", loop: "guide" },
  plugins: { title: "Plugins", loop: "guide" },
  frenzy: { title: "PVM Frenzy", loop: "home" },
  tilerace: { title: "Tile Race", loop: "home" },
};

export const PAGE_NAMES: readonly string[] = Object.keys(PAGES);

export function pageCard(name: string): Card | null {
  const page = PAGES[name];
  return page ? { loop: page.loop, text: { kicker: "Iron Foundry", title: page.title } } : null;
}

export interface BoardRow {
  name: string;
  value: number;
}

/** The leaderboards, by the last part of their address. */
const BOARDS: Record<string, { title: string; loop: string }> = {
  ranking: { title: "Ranking", loop: "ranking" },
  pb: { title: "Personal Bests", loop: "boss-chambers_of_xeric" },
  clog: { title: "Collection Logs", loop: "collection-logs" },
  kc: { title: "Killcounts", loop: "boss-general_graardor" },
  cluescrolls: { title: "Cluescrolls", loop: "cluescrolls" },
};

export const BOARD_NAMES: readonly string[] = Object.keys(BOARDS);

/** The first three of a board. A player can come twice, with and without a no-break space. */
function topThree(rows: BoardRow[]): Place[] {
  const best = new Map<string, BoardRow>();
  for (const { name, value } of rows.toSorted((a, b) => b.value - a.value)) {
    const plain = plainName(name);
    if (!best.has(plain.toLowerCase())) best.set(plain.toLowerCase(), { name: plain, value });
  }
  return [...best.values()].slice(0, 3).map(({ name, value }) => ({ name, value: value.toLocaleString("en-US") }));
}

/** A board of many bosses has no first three, so its rows are empty. */
export function boardCard(name: string, rows: BoardRow[], players: number | null): Card | null {
  const board = BOARDS[name];
  if (!board) return null;
  const kicker = players === null ? "Leaderboards" : `Leaderboards, ${shortNumber(players)} players`;
  return { loop: board.loop, text: { kicker, title: board.title, places: topThree(rows) } };
}
