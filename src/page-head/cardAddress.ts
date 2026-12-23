import { BOARD_NAMES, PAGE_NAMES } from "../embed/cards/clanCards";
import type { ContentPageType } from "../embed/cards/entryCard";

export interface ContentAddress {
  pageType: ContentPageType;
  slug: string;
}

const CONTENT_BASES: Record<string, ContentPageType> = { resources: "resource", plugins: "plugin" };

export function matchContentEntry(pathname: string): ContentAddress | null {
  const match = /^\/(resources|plugins)\/([^/]+)$/.exec(pathname);
  return match ? { pageType: CONTENT_BASES[match[1]!]!, slug: decodeURIComponent(match[2]!) } : null;
}

export const matchCompetition = (pathname: string): string | null => /^\/competitions\/(\d+)$/.exec(pathname)?.[1] ?? null;

/** The link card of a page, as its address under `/embed/`. A page without its own card shows the one of Home. */
export function cardAddress(pathname: string, isKnownCompetition: boolean): string {
  const content = matchContentEntry(pathname);
  if (content) return `content/${content.pageType}/${encodeURIComponent(content.slug)}.gif`;
  const [section = "", page = ""] = pathname.split("/").filter(Boolean);
  if (section === "competitions") return isKnownCompetition ? `competition/${page}.gif` : "competition.gif";
  if (section === "leaderboards") return `leaderboard/${BOARD_NAMES.includes(page) ? page : "pb"}.gif`;
  if (section === "rules") return "rules.gif";
  const name = section === "activities" ? page : section;
  return PAGE_NAMES.includes(name) ? `page/${name}.gif` : "home.gif";
}
