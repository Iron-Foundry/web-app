import { beside, fillShape, type Point } from "@/components/lava/paintParts";
import { hash, LAVA, pickColor } from "@/components/lava/palette";
import { SPACING } from "./lavaLine";
import type { LavaShape } from "./liquidShape";

type Ctx = CanvasRenderingContext2D;

/** One ember for this many px of lava. */
const EVERY = 48;
/** The steps of a line that a streak moves in a second. */
const SPEED = 5;

/** Mostly small values, and a few near 1. */
const seldom = (at: number): number => at ** 3;

/** Embers that rise through most of the row and go out. Each has its own size, speed, height, drift and flicker, and a new set of them on each rise. */
export function paintEmbers(ctx: Ctx, { lines, heights }: LavaShape, seconds: number): void {
  lines.forEach((line, n) => {
    const count = Math.max(2, Math.round((line.length * SPACING) / EVERY));
    for (let k = 0; k < count; k++) {
      const seed = n * 40 + 71;
      const age = seconds / (3 + 6 * hash(k, seed)) + hash(k, seed + 1);
      const [turn, t] = [Math.floor(age) % 500, age % 1];
      const one = k + turn * 31;
      const of = (salt: number): number => hash(one, seed + salt);
      const p = line[Math.floor(of(2) * line.length)]!;
      const climb = heights[n]! * (0.3 + 0.62 * Math.sqrt(of(4)));
      const drift = (of(7) - 0.5) * 46 * t + Math.sin(t * (3 + 6 * of(8)) + of(9) * 6) * (2 + 7 * of(10)) * t;
      const flicker = 0.72 + 0.28 * Math.sin(seconds * (3 + 7 * of(11)) + one);
      ctx.globalAlpha = (0.35 + 0.6 * of(12)) * flicker * Math.min(1, t / 0.08) * (1 - t) ** 0.8;
      ctx.fillStyle = pickColor(LAVA.embers, of(5));
      ctx.beginPath();
      ctx.arc(p.x + (of(3) - 0.5) * p.w * 1.4 + drift, p.y - p.w * 0.4 - climb * (1 - (1 - t) ** 1.4), (0.55 + 1.75 * seldom(of(6))) * (1 - 0.45 * t), 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.globalAlpha = 1;
}

/** The bright streaks that move along the feet. */
export function paintStreaks(ctx: Ctx, { feet }: LavaShape, seconds: number): void {
  feet.forEach(({ line }, n) => {
    const count = Math.floor(line.length / 14);
    for (let k = 0; k < count; k++) {
      const seed = n * 50 + 31;
      const start = (hash(k, seed) * line.length + seconds * SPEED * (0.7 + 0.6 * hash(k, seed + 1))) % line.length;
      const run = 8 + Math.floor(hash(k, seed + 2) * 20);
      const lane = (hash(k, seed + 3) - 0.5) * 0.9;
      const thick = 0.04 + 0.06 * hash(k, seed + 4);
      const [left, right]: [Point[], Point[]] = [[], []];
      for (let step = 0; step <= run; step += 2) {
        const at = start + step;
        const [a, b] = [line[Math.floor(at)], line[Math.floor(at) + 1]];
        if (!a || !b) break;
        const part = at % 1;
        const p = { ...a, x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part };
        const taper = thick * Math.sin((Math.PI * step) / run);
        left.push(beside(p, lane + taper));
        right.push(beside(p, lane - taper));
      }
      if (left.length > 2) fillShape(ctx, pickColor(LAVA.streaks, hash(k, seed + 5)), [...left, ...right.reverse()]);
    }
  });
}
