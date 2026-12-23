import { paintStream } from "./paintStream";
import { streamLine, type Knot, type StreamPoint } from "./streamLine";

const TILE = 480;
const PHONE = 768;
const MOST_SCALE = 1.5;
const ABOVE_PAGE = -60;
const BELOW_LAST = 120;

export interface PageKnot extends Knot {
  node: HTMLElement;
}

function placeIn(node: HTMLElement, page: HTMLElement): [number, number] {
  let [left, top] = [0, 0];
  for (let at: HTMLElement | null = node; at && at !== page; at = at.offsetParent as HTMLElement | null) {
    left += at.offsetLeft;
    top += at.offsetTop;
  }
  return [left, top];
}

function knotAt(node: HTMLElement, page: HTMLElement): PageKnot {
  const [left, top] = placeIn(node, page);
  const pool = node.dataset.knot === "pool";
  const [least, most] = innerWidth < PHONE ? [40, 120] : [62, 165];
  return {
    node,
    pool,
    x: left + node.offsetWidth / 2,
    y: top + node.offsetHeight * (pool ? 0.92 : 0.5),
    reach: Math.min(most, Math.max(least, node.offsetWidth * 0.62)),
  };
}

/** The boxes of a page the stream runs through, from the top down. */
export function knotsOf(page: HTMLElement): PageKnot[] {
  return Array.from(page.querySelectorAll<HTMLElement>("[data-knot]")).filter((node) => node.offsetWidth).map((node) => knotAt(node, page));
}

/** The left and right edge of the metal between two heights, or null where there is none. */
function edgesAt(line: StreamPoint[], knots: Knot[], top: number, width: number): [number, number] | null {
  const xs = line.filter((p) => p.y > top - 60 && p.y < top + TILE + 60).flatMap((p) => [p.x - width * 3.2, p.x + width * 3.2]);
  for (const k of knots) {
    if (k.pool && k.y > top - 120 && k.y < top + TILE + 120) xs.push(k.x - k.reach * 1.25, k.x + k.reach * 1.25);
  }
  return xs.length ? [Math.min(...xs), Math.max(...xs)] : null;
}

/** The whole stream of a page as painted canvases, each at its place on the page. */
export function paintTiles(page: HTMLElement, knots: PageKnot[]): HTMLCanvasElement[] {
  const first = knots[0];
  const last = knots.at(-1);
  if (!first || !last || knots.length < 2) return [];
  const width = innerWidth < PHONE ? 20 : 34;
  const line = streamLine([{ x: first.x, y: ABOVE_PAGE, pool: false, reach: 0 }, ...knots], width);
  const scale = Math.min(devicePixelRatio, MOST_SCALE);
  const tiles: HTMLCanvasElement[] = [];
  for (let top = 0; top < last.y + BELOW_LAST; top += TILE) {
    const edges = edgesAt(line, knots, top, width);
    if (!edges) continue;
    const left = Math.floor(Math.max(0, edges[0]));
    const right = Math.ceil(Math.min(page.offsetWidth, edges[1]));
    const tile = document.createElement("canvas");
    tile.width = Math.round((right - left) * scale);
    tile.height = Math.round(TILE * scale);
    tile.style.cssText = `left:${left}px;top:${top}px;width:${right - left}px;height:${TILE}px`;
    const ctx = tile.getContext("2d");
    if (!ctx) throw new Error("The browser gave no 2D canvas for the lava stream");
    ctx.scale(scale, scale);
    ctx.translate(-left, -top);
    paintStream(ctx, line, knots, top, top + TILE);
    tiles.push(tile);
  }
  return tiles;
}
