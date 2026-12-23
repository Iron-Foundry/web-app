import { serve } from "bun";
import { join } from "path";
import { handleEmbedRoutes } from "./embed/routes";
import { fetchJson } from "./embed/utils";
import type { CompetitionFixture } from "./embed/types";
import type { EntryDetail } from "./types/content";
import { securityHeaders } from "./lib/security";
import { buildSitemap } from "./lib/sitemap";
import { apiCatalog, linkHeader } from "./lib/agent-discovery";
import { wantsMarkdown, pageMarkdown, markdownHeaders } from "./lib/markdown-negotiation";
import { matchCompetition, matchContentEntry } from "./page-head/cardAddress";
import { buildOgTags, buildStructuredData, type PageContext } from "./page-head/pageHead";
import { getMeta } from "./page-head/pageMeta";

const PUBLIC_API_URL = process.env.BUN_PUBLIC_API_URL ?? "http://localhost:8000";
const INTERNAL_API_URL = process.env.INTERNAL_API_URL ?? PUBLIC_API_URL;
const SITE_URL = (process.env.SITE_URL ?? "https://ironfoundry.cc").replace(/\/$/, "");
const DIST = join(import.meta.dir, "..", "dist");

const rawHtml = await Bun.file(join(DIST, "index.html")).text();

function renderDocument(page: PageContext, nonce: string): string {
  const head = buildOgTags(page);
  const structuredData = buildStructuredData(page, nonce);
  return rawHtml
    .replace(`<script type="importmap">`, `<script type="importmap" nonce="${nonce}">`)
    .replace(
      "<head>",
      `<head><script nonce="${nonce}">window.__API_URL__=${JSON.stringify(PUBLIC_API_URL)};</script>`,
    )
    .replace(
      /<title>[^<]*<\/title>/,
      structuredData ? `${head}\n    ${structuredData}` : head,
    );
}

function publicFile(body: string, contentType: string): Response {
  return new Response(body, {
    headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" },
  });
}

async function staticAsset(pathname: string): Promise<Response | null> {
  if (pathname === "/" || !pathname.includes(".")) return null;
  const file = Bun.file(join(DIST, pathname));
  if (!(await file.exists())) return null;
  const isHashed = /\.(js|css)$/i.test(pathname);
  return new Response(file, { headers: { "Cache-Control": isHashed ? "public, max-age=31536000, immutable" : "public, max-age=86400" } });
}

/** Undefined, with a log line, when the API gives no answer. The page then shows its general title and card. */
async function orUndefined<T>(answer: Promise<T>): Promise<T | undefined> {
  try {
    return await answer;
  } catch (error) {
    console.error("[page-head] a page fact failed:", error);
    return undefined;
  }
}

async function loadPageContext(pathname: string): Promise<PageContext> {
  const page: PageContext = { siteUrl: SITE_URL, pathname, epoch: Math.floor(Date.now() / 1000) };
  const compId = matchCompetition(pathname);
  if (compId) {
    const all = await orUndefined(fetchJson<CompetitionFixture[]>(`${INTERNAL_API_URL}/clan/competitions`));
    return { ...page, comp: all?.find(({ id }) => String(id) === compId) };
  }
  const content = matchContentEntry(pathname);
  if (!content) return page;
  const entry = await orUndefined(fetchJson<EntryDetail>(`${INTERNAL_API_URL}/content/${content.pageType}/entries/by-slug/${encodeURIComponent(content.slug)}`));
  return { ...page, content: { pageType: content.pageType, entry: entry ?? null } };
}

serve({
  port: 3000,
  async fetch(req) {
    const { pathname } = new URL(req.url);

    const embedResponse = await handleEmbedRoutes(req, INTERNAL_API_URL);
    if (embedResponse) return embedResponse;

    if (pathname === "/.well-known/api-catalog") return publicFile(apiCatalog(PUBLIC_API_URL), "application/linkset+json");
    if (pathname === "/sitemap.xml") return publicFile(await buildSitemap(SITE_URL, INTERNAL_API_URL), "application/xml; charset=utf-8");

    const asset = await staticAsset(pathname);
    if (asset) return asset;

    const page = await loadPageContext(pathname);
    if (wantsMarkdown(req.headers.get("accept"))) {
      const meta = getMeta(pathname);
      const md = pageMarkdown(meta.title, meta.description, page.content?.entry ?? null);
      return new Response(md, { headers: markdownHeaders(md) });
    }

    const nonce = crypto.randomUUID();
    return new Response(renderDocument(page, nonce), {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-cache",
        Vary: "Accept",
        Link: linkHeader(PUBLIC_API_URL),
        ...securityHeaders(PUBLIC_API_URL, nonce),
      },
    });
  },
});

console.log(`Production server running on :3000`);
