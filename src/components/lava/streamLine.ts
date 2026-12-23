import { noise } from "./palette";

/** A point the stream runs through. A pool knot also holds a round pool with a reach. */
export interface Knot {
  x: number;
  y: number;
  pool: boolean;
  reach: number;
}

/** One step of the stream: its place, the direction across it, and its half width. */
export interface StreamPoint {
  x: number;
  y: number;
  nx: number;
  ny: number;
  w: number;
}

const SPACING = 6;

/** A smooth x for each y: it leans through a knot, and turns only where the row of knots turns. */
export function bendThrough(knots: Knot[]): (y: number) => number {
  const rise = knots.slice(1).map((k, i) => (k.x - knots[i]!.x) / (k.y - knots[i]!.y));
  const lean = knots.map((_, i) => {
    const [before, after] = [rise[i - 1], rise[i]];
    if (before === undefined || after === undefined || before * after <= 0) return 0;
    return (2 * before * after) / (before + after);
  });
  return (y) => {
    const i = Math.min(knots.length - 2, Math.max(0, knots.findIndex((k) => k.y > y) - 1));
    const [from, to] = [knots[i]!, knots[i + 1]!];
    const gap = to.y - from.y;
    const t = Math.min(1, Math.max(0, (y - from.y) / gap));
    const s = 1 - t;
    return from.x * s * s * (1 + 2 * t) + lean[i]! * gap * t * s * s
      + to.x * t * t * (3 - 2 * t) - lean[i + 1]! * gap * t * t * s;
  };
}

/** The stream from the first knot to the last, in even steps along its length. */
export function streamLine(knots: Knot[], width: number): StreamPoint[] {
  const bend = bendThrough(knots);
  const line: StreamPoint[] = [];
  let along = 0;
  let before: number | null = null;
  for (let y = knots[0]!.y; y <= knots.at(-1)!.y; y += 1) {
    const x = bend(y);
    along += before === null ? 0 : Math.hypot(x - before, 1);
    before = x;
    if (along < line.length * SPACING) continue;
    const slope = bend(y + 1) - bend(y - 1);
    const size = Math.hypot(slope, 2);
    line.push({ x, y, nx: 2 / size, ny: -slope / size, w: width * (0.84 + 0.34 * noise(line.length / 26, 77)) });
  }
  return line;
}
