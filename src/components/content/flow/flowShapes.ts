export type Point = [x: number, y: number];

export interface Drawing {
  width: number;
  height: number;
  /** The stems and twigs. */
  solid: string[];
  /** The lying lines. They fade out at their far ends. */
  lying: string[];
  /** The twig to the guide the reader has open. */
  open: string[];
  /** The part of the width where a lying line is at full strength. */
  full: [from: number, to: number];
}

const STEPS = 10;

/** A smooth line through all the points. */
export function through(points: Point[]): Point[] {
  const at = (i: number): Point => points[Math.min(points.length - 1, Math.max(0, i))]!;
  const line: Point[] = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < STEPS; s += 1) {
      const t = s / STEPS;
      const blend = (k: 0 | 1): number => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t ** 2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      line.push([blend(0), blend(1)]);
    }
  }
  return [...line, at(points.length - 1)];
}

/** Thickest at the start, and thin at the end. */
export const taper = (most: number) => (u: number): number => 0.4 + most * (1 - u) ** 0.8;
/** Starts hidden inside the stem, is thickest where it leaves, and thins out to the end. */
export const shoot = (most: number) => (u: number): number => 0.4 + most * Math.min(1, u * 5) * (1 - u) ** 0.7;

/** The outline of a line whose thickness changes along its way, from u = 0 to u = 1. All outlines turn the same way, so they join into one piece. */
export function ribbon(line: Point[], widthAt: (u: number) => number): string {
  const [left, right]: [string[], string[]] = [[], []];
  line.forEach(([x, y], i) => {
    const [before, after] = [line[Math.max(0, i - 1)]!, line[Math.min(line.length - 1, i + 1)]!];
    const [dx, dy] = [after[0] - before[0], after[1] - before[1]];
    const half = widthAt(i / (line.length - 1)) / 2 / (Math.hypot(dx, dy) || 1);
    left.push(`${(x - dy * half).toFixed(1)} ${(y + dx * half).toFixed(1)}`);
    right.unshift(`${(x + dy * half).toFixed(1)} ${(y - dx * half).toFixed(1)}`);
  });
  return `M${[...left, ...right].join("L")}Z`;
}

/** The sway of an upright line around x. */
export const swayAt = (x: number, y: number): number => x + 2.5 * Math.sin(y / 52);

export function upright(x: number, from: number, to: number): Point[] {
  const count = Math.max(2, Math.ceil((to - from) / 24));
  return Array.from({ length: count + 1 }, (_, i) => {
    const y = from + ((to - from) * i) / count;
    return [swayAt(x, y), y];
  });
}

/** The way out of the stem: it runs along the stem first, then bends to one side. */
const leave = (x: number, y: number, reach: number): Point[] => [[swayAt(x, y - 26), y - 26], [swayAt(x, y - 16) + reach * 0.04, y - 16], [x + reach * 0.3, y - 5], [x + reach * 0.65, y - 0.8]];

/** A short twig from the stem at x to its end. */
export const twig = (x: number, end: number, y: number): Point[] => through([...leave(x, y, end - x), [end, y]]);

/** A lying line that grows out of the stem at x and runs to its end. Its wave starts flat, so there is no kink at the bend. */
export function grownLine(x: number, end: number, y: number): Point[] {
  const side = Math.sign(end - x);
  const start = x + side * 28;
  const count = Math.max(1, Math.ceil(Math.abs(end - start) / 45));
  const wave = Array.from({ length: count + 1 }, (_, i): Point => {
    const far = (Math.abs(end - start) * i) / count;
    return [start + side * far, y + 2.6 * Math.min(1, far / 160) * Math.sin(far / 110)];
  });
  return through([...leave(x, y, side * 28), ...wave]);
}
