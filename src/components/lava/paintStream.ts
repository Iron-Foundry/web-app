import { hash, LAVA, pickColor } from "./palette";
import { beside, fillShape, paintBand, paintPoolHeat, paintPoolRim, paintRock, type Point } from "./paintParts";
import type { Knot, StreamPoint } from "./streamLine";

type Ctx = CanvasRenderingContext2D;

const STREAKS = 0.42;
const ROCKS = 0.34;
/** The steps of all layers divide this, so two tiles start a layer at the same place and meet without a seam. */
const COMMON_STEP = 105;

/** The banks: each plate starts at the edge the last one ended on. */
function paintPlates(ctx: Ctx, line: StreamPoint[], from: number, to: number): void {
  const step = 5;
  for (let i = from; i < to - step; i += step) {
    for (const side of [1, -1]) {
      const seed = side > 0 ? 7 : 19;
      const [a, b] = [line[i]!, line[i + step - 1]!];
      const edge = (at: number, salt: number, low: number): number => side * (low + 0.12 * hash(at, seed + salt));
      const [inner, outer] = [edge(i, 1, 0.66), edge(i, 2, 1.04)];
      const corners = [beside(a, inner), beside(a, outer), beside(b, edge(i + step, 2, 1.04)), beside(b, edge(i + step, 1, 0.66))] as const;
      fillShape(ctx, pickColor(LAVA.plates, hash(i, seed + 5)), [...corners]);
      const [mx, my] = beside(a, (inner + outer) * 0.52);
      const lit: Point = [mx + (corners[2][0] - corners[1][0]) * 0.3, my + (corners[2][1] - corners[1][1]) * 0.3];
      fillShape(ctx, LAVA.facet, [corners[1], corners[0], lit]);
    }
  }
}

function paintStreaks(ctx: Ctx, line: StreamPoint[], from: number, to: number): void {
  for (let i = from; i < to; i += 3) {
    if (hash(i, 31) > STREAKS) continue;
    const run = 10 + Math.floor(hash(i, 32) * 26);
    const lane = (hash(i, 33) - 0.5) * 1.05;
    const thick = 0.018 + 0.035 * hash(i, 34);
    const left: Point[] = [];
    const right: Point[] = [];
    for (let k = 0; k <= run; k += 2) {
      const p = line[i + k];
      if (!p) break;
      const drift = lane + 0.12 * Math.sin((i + k) / 17 + i);
      const taper = thick * Math.sin((Math.PI * k) / run);
      left.push(beside(p, drift + taper));
      right.push(beside(p, drift - taper));
    }
    if (left.length > 2) fillShape(ctx, pickColor(LAVA.streaks, hash(i, 35)), [...left, ...right.reverse()]);
  }
}

function paintRocks(ctx: Ctx, line: StreamPoint[], from: number, to: number): void {
  for (let i = from; i < to; i += 7) {
    if (hash(i, 41) > ROCKS) continue;
    const p = line[i]!;
    paintRock(ctx, beside(p, (hash(i, 42) - 0.5) * 0.9), p.w * (0.07 + 0.13 * hash(i, 43)), i);
  }
}

function paintEmbers(ctx: Ctx, line: StreamPoint[], from: number, to: number): void {
  for (let i = from; i < to; i += 4) {
    if (hash(i, 51) > 0.4) continue;
    const side = hash(i, 52) > 0.5 ? 1 : -1;
    const [x, y] = beside(line[i]!, side * (1.25 + 1.5 * hash(i, 53) ** 2));
    const size = 1.5 + 3.5 * hash(i, 54);
    ctx.fillStyle = pickColor(LAVA.embers, hash(i, 55));
    ctx.globalAlpha = 0.45 + 0.55 * hash(i, 56);
    ctx.fillRect(x, y, size, size);
  }
  ctx.globalAlpha = 1;
}

function paintGlow(ctx: Ctx, line: StreamPoint[], from: number, to: number): void {
  ctx.globalAlpha = 0.011;
  for (let reach = 2.6; reach > 1.05; reach -= 0.1) paintBand(ctx, line, { from, to, step: 5, reach, ragged: 0, seed: 3, color: "#ff5a10" });
  ctx.globalAlpha = 1;
}

/** Paints the part of the stream between two heights of the page. Two neighbouring tiles paint the same metal where they meet. */
export function paintStream(ctx: Ctx, line: StreamPoint[], knots: Knot[], top: number, bottom: number): void {
  const start = line.findIndex((p) => p.y > top - 260);
  const from = Math.max(0, Math.floor(start / COMMON_STEP) * COMMON_STEP);
  const last = line.findIndex((p) => p.y > bottom + 160);
  const to = last < 0 ? line.length - 1 : Math.min(line.length - 1, Math.ceil(last / COMMON_STEP) * COMMON_STEP);
  const pools = knots.map((knot, index) => ({ knot, index })).filter(({ knot }) => knot.pool && knot.y > top - 200 && knot.y < bottom + 200);
  if (start >= 0) paintGlow(ctx, line, from, to);
  pools.forEach(({ knot, index }) => paintPoolRim(ctx, knot, index));
  if (start >= 0) {
    paintBand(ctx, line, { from, to, step: 5, reach: 1.08, ragged: 0.28, seed: 5, color: LAVA.base });
    LAVA.core.forEach(([reach, color], k) => paintBand(ctx, line, { from, to, step: k < 3 ? 5 : 7, reach, ragged: 0.5 + k * 0.12, seed: 60 + k * 9, color }));
    paintStreaks(ctx, line, from, to);
    paintRocks(ctx, line, from, to);
    paintPlates(ctx, line, from, to);
    paintEmbers(ctx, line, from, to);
  }
  pools.forEach(({ knot, index }) => paintPoolHeat(ctx, knot, index));
}
