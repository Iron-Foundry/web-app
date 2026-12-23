import type { ContentPageType } from "../embed/cards/entryCard";
import type { CompetitionFixture } from "../embed/types";
import { markdownExcerpt } from "../embed/utils";
import { articleLd, breadcrumbLd, organizationLd, renderJsonLd, websiteLd } from "../lib/structured-data";
import type { EntryDetail } from "../types/content";
import { cardAddress } from "./cardAddress";
import { getMeta, type PageMeta } from "./pageMeta";

export interface PageContext {
  siteUrl: string;
  pathname: string;
  /** Seconds. It makes a chat app fetch the card again for each new link. */
  epoch: number;
  comp?: CompetitionFixture;
  content?: { pageType: ContentPageType; entry: EntryDetail | null };
}

const CARD_SIZE = { width: 800, height: 420 };

const KEYWORDS =
  "Iron Foundry, OSRS clan, Ironman clan, OSRS Ironman clan, Old School RuneScape clan, " +
  "iron clan, PvM clan, social clan, mixed PvM, Ironman, Ironwoman, OSRS";

const STATUS_LABEL: Record<CompetitionFixture["status"], string> = { ongoing: "Ongoing", upcoming: "Upcoming", finished: "Finished" };

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const pageUrl = ({ siteUrl, pathname }: PageContext): string => `${siteUrl}${pathname === "/" ? "" : pathname}`;
const cardUrl = ({ siteUrl, pathname, comp, epoch }: PageContext): string => `${siteUrl}/embed/${cardAddress(pathname, comp !== undefined)}?t=${epoch}`;
const logoUrl = ({ siteUrl }: PageContext): string => `${siteUrl}/og-image.png`;

function metaOf({ pathname, comp, content }: PageContext): PageMeta {
  if (content?.entry) {
    const section = content.pageType === "plugin" ? "Plugins" : "Resources & Guides";
    return { title: `${content.entry.title} | Iron Foundry`, description: markdownExcerpt(content.entry.body) || `${section} - Iron Foundry.` };
  }
  if (comp) {
    return { title: `${comp.title} | Iron Foundry`, description: `${STATUS_LABEL[comp.status]} Iron Foundry competition - ${comp.participantCount ?? 0} participants.` };
  }
  return getMeta(pathname);
}

function articleTags({ created_at, updated_at, author }: EntryDetail): string[] {
  const facts = { published_time: created_at, modified_time: updated_at, author: author?.rsn ?? author?.discord_username };
  return Object.entries(facts).flatMap(([name, value]) => (value ? [`<meta property="article:${name}" content="${escapeHtml(value)}">`] : []));
}

export function buildOgTags(page: PageContext): string {
  const { title, description } = metaOf(page);
  const entry = page.content?.entry;
  const [safeTitle, safeDescription, url, card] = [title, description, pageUrl(page), cardUrl(page)].map(escapeHtml);
  return [
    `<title>${safeTitle}</title>`,
    `<meta name="description" content="${safeDescription}">`,
    `<meta name="keywords" content="${KEYWORDS}">`,
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:site_name" content="Iron Foundry">`,
    `<meta property="og:type" content="${entry ? "article" : "website"}">`,
    `<meta property="og:title" content="${safeTitle}">`,
    `<meta property="og:description" content="${safeDescription}">`,
    `<meta property="og:image" content="${card}">`,
    `<meta property="og:image:type" content="image/gif">`,
    `<meta property="og:image:width" content="${CARD_SIZE.width}">`,
    `<meta property="og:image:height" content="${CARD_SIZE.height}">`,
    `<meta property="og:image:alt" content="${safeTitle}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:logo" content="${logoUrl(page)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${safeTitle}">`,
    `<meta name="twitter:description" content="${safeDescription}">`,
    `<meta name="twitter:image" content="${card}">`,
    ...(entry ? articleTags(entry) : []),
  ].join("\n    ");
}

export function buildStructuredData(page: PageContext, nonce: string): string {
  const { siteUrl, pathname, comp, content } = page;
  if (content?.entry) {
    return renderJsonLd([articleLd(pageUrl(page), cardUrl(page), content.entry), breadcrumbLd(siteUrl, pathname, content.entry.title)], nonce);
  }
  const home = pathname === "/" ? [organizationLd(siteUrl, logoUrl(page)), websiteLd(siteUrl)] : [];
  return renderJsonLd([...home, breadcrumbLd(siteUrl, pathname, comp?.title)], nonce);
}
