import { hash, LAVA, noise, pickColor } from "./palette";
import type { Knot, StreamPoint } from "./streamLine";

export type Point = [number, number];

export function fillShape(ctx: CanvasRenderingContext2D, color: string, points: Point[]): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

/** A place beside the stream, in half widths from its middle. */
export function beside(p: StreamPoint, across: number): Point {
  return [p.x + p.nx * p.w * across, p.y + p.ny * p.w * across];
}

interface Band {
  from: number;
  to: number;
  step: number;
  reach: number;
  ragged: number;
  seed: number;
  color: string;
}

/** A run of the stream with ragged, faceted edges. */
export function paintBand(ctx: CanvasRenderingContext2D, line: StreamPoint[], band: Band): void {
  const { from, to, step, reach, ragged, seed, color } = band;
  const left: Point[] = [];
  const right: Point[] = [];
  for (let i = from; i <= to; i += step) {
    const p = line[Math.min(i, line.length - 1)]!;
    left.push(beside(p, reach * (1 + ragged * (noise(i / step / 1.7, seed) - 0.5))));
    right.push(beside(p, -reach * (1 + ragged * (noise(i / step / 1.7, seed + 50) - 0.5))));
  }
  fillShape(ctx, color, [...left, ...right.reverse()]);
}

/** A stone with a hot rim that floats on the metal. */
export function paintRock(ctx: CanvasRenderingContext2D, [x, y]: Point, radius: number, seed: number, squash = 1): void {
  const ring = (grow: number): Point[] => Array.from({ length: 7 }, (_, k) => {
    const angle = (k / 7) * Math.PI * 2;
    const r = radius * grow * (0.72 + 0.5 * hash(k, seed));
    return [x + Math.cos(angle) * r, y + Math.sin(angle) * r * squash];
  });
  fillShape(ctx, "#ffd65a", ring(1.22));
  const body = ring(1);
  fillShape(ctx, pickColor(LAVA.plates, hash(seed, 3)), body);
  fillShape(ctx, LAVA.facet, [body[4]!, body[5]!, body[6]!, [x, y]]);
}

const SIDES = 26;
const TILT = 0.32;

function poolRing(knot: Knot, seed: number): (k: number, size: number, ragged: number, salt: number) => Point {
  return (k, size, ragged, salt) => {
    const angle = (k / SIDES) * Math.PI * 2;
    const r = knot.reach * size * (1 + ragged * (hash(k % SIDES, seed + salt) - 0.5));
    return [knot.x + Math.cos(angle) * r, knot.y + Math.sin(angle) * r * TILT];
  };
}

const wholeRing = (at: ReturnType<typeof poolRing>, size: number, ragged: number, salt: number): Point[] =>
  Array.from({ length: SIDES }, (_, k) => at(k, size, ragged, salt));

const poolSeed = (index: number): number => 900 + index * 13;

/** The crust round a pool. It goes under the stream, so the metal runs in. */
export function paintPoolRim(ctx: CanvasRenderingContext2D, knot: Knot, index: number): void {
  const seed = poolSeed(index);
  const at = poolRing(knot, seed);
  fillShape(ctx, LAVA.base, wholeRing(at, 1.1, 0.14, 1));
  fillShape(ctx, LAVA.core[0]![1], wholeRing(at, 0.93, 0.16, 2));
  for (let k = 0; k < SIDES; k += 1) {
    const inner = 0.76 + 0.12 * hash(k, seed + 21);
    const outer = 1.0 + 0.14 * hash(k, seed + 22);
    const [a, b, c, d] = [at(k + 0.08, inner, 0, 0), at(k + 0.08, outer, 0, 0), at(k + 0.9, outer, 0, 0), at(k + 0.9, inner, 0, 0)];
    fillShape(ctx, pickColor(LAVA.plates, hash(k, seed + 23)), [a, b, c, d]);
    fillShape(ctx, LAVA.facet, [a, b, [(c[0] + a[0]) / 2, (c[1] + a[1]) / 2]]);
  }
}

/** The hot middle of a pool. It goes over the stream. */
export function paintPoolHeat(ctx: CanvasRenderingContext2D, knot: Knot, index: number): void {
  const seed = poolSeed(index);
  const at = poolRing(knot, seed);
  LAVA.core.slice(1).forEach(([size, color], k) => fillShape(ctx, color, wholeRing(at, size * 1.08, 0.16, 3 + k)));
  for (let k = 0; k < 5; k += 1) {
    const angle = hash(k, seed + 30) * Math.PI * 2;
    const r = knot.reach * (0.35 + 0.35 * hash(k, seed + 31));
    const place: Point = [knot.x + Math.cos(angle) * r, knot.y + Math.sin(angle) * r * TILT];
    paintRock(ctx, place, knot.reach * (0.035 + 0.05 * hash(k, seed + 32)), seed + k, 0.5);
  }
}
