import type { Card } from "./cards/card";
import { pageCard, RULES_CARD } from "./cards/clanCards";
import type { ContentPageType } from "./cards/entryCard";
import { drawnCard, stillCard } from "./drawnCards";
import { loadBoardCard, loadCompetitionCard, loadCurrentCompetitionCard, loadEntryCard, loadHomeCard, loadMemberCard, loadTopFive } from "./sources";

const MAX_AGE_SECONDS = 60;

type CardSource = (api: string, parts: string[]) => Promise<Card | null> | Card | null;

/** The address of each card, without its ending. A null card is a 404. */
const CARDS: [RegExp, CardSource][] = [
  [/^home$/, loadHomeCard],
  [/^rules$/, () => RULES_CARD],
  [/^page\/([a-z]+)$/, (_, [name]) => pageCard(name!)],
  [/^leaderboard\/([a-z]+)$/, (api, [name]) => loadBoardCard(name!, api)],
  [/^competition$/, loadCurrentCompetitionCard],
  [/^competition\/(\d+)$/, (api, [id]) => loadCompetitionCard(id!, api)],
  [/^member\/([^/]+)$/, (api, [rsn]) => loadMemberCard(rsn!, api)],
  [/^content\/(resource|plugin)\/(.+)$/, (api, [type, slug]) => loadEntryCard(type as ContentPageType, slug!, api)],
];

async function answerCard(name: string, api: string): Promise<Response | null> {
  for (const [pattern, source] of CARDS) {
    const match = pattern.exec(name);
    if (!match) continue;
    const card = await source(api, match.slice(1).map(decodeURIComponent));
    if (!card) return new Response("Not found", { status: 404 });
    return new Response(new Uint8Array(await drawnCard(card)), {
      headers: { "Content-Type": "image/gif", "Cache-Control": `public, max-age=${MAX_AGE_SECONDS}, s-maxage=0` },
    });
  }
  return null;
}

/** The download of the Export Top 5 action. */
async function answerTopFive({ searchParams }: URL, api: string): Promise<Response> {
  const id = searchParams.get("id") ?? "";
  const metrics = searchParams.getAll("metric");
  if (!id || metrics.length === 0) return new Response("Missing id or metric", { status: 400 });
  const topFive = await loadTopFive(id, metrics, searchParams.get("label") ?? undefined, api);
  if (!topFive) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(await stillCard(topFive.loop, topFive.text)), {
    headers: { "Content-Type": "image/png", "Content-Disposition": 'attachment; filename="competition-top5.png"', "Cache-Control": "no-store" },
  });
}

/** Answers `/embed/*`, for the dev server and the production server. Null for any other address. */
export async function handleEmbedRoutes(req: Request, api: string): Promise<Response | null> {
  const url = new URL(req.url);
  const { pathname } = url;
  if (!pathname.startsWith("/embed/")) return null;
  try {
    if (pathname === "/embed/competition-top5.png") return await answerTopFive(url, api);
    return pathname.endsWith(".gif") ? await answerCard(pathname.slice("/embed/".length, -".gif".length), api) : null;
  } catch (error) {
    console.error(`[embed] ${pathname} failed:`, error);
    return new Response("Failed to render", { status: 500 });
  }
}
