/** Where the ranked players stand on the mountain, and where raised ones go. */

export interface Spot {
  x: number;
  z: number;
}

export interface PlayerColumn extends Spot {
  tall: number;
  radius: number;
  seed: number;
}

/** The top 3 stand on wide pillars at the summit. */
export const SUMMIT: Spot[] = [{ x: 0, z: -0.12 }, { x: -0.64, z: 0.14 }, { x: 0.64, z: 0.14 }];
export const SUMMIT_WIDE = 0.3;

const WIDE = 0.172;
const TOP = 2.6;
const CURVE = 0.62;
/** Raised players keep this far from the middle, and stand this far to the front at least. */
const FRONT = 1.25;
const SHALLOW = 0.5;

/** Places on a six-sided grid, from the middle out, round the pillars of the summit. */
function gridSpots(total: number): Spot[] {
  const grid: Spot[] = [];
  const reach = Math.ceil(Math.sqrt(total / 3)) + 4;
  for (let q = -reach; q <= reach; q += 1) {
    for (let r = -reach; r <= reach; r += 1) grid.push({ x: WIDE * (q + r / 2), z: WIDE * r * (Math.sqrt(3) / 2) });
  }
  return grid
    .filter(({ x, z }) => SUMMIT.every((pillar) => Math.hypot(x - pillar.x, z - pillar.z) > SUMMIT_WIDE + 0.07))
    .sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z) || Math.atan2(a.z, a.x) - Math.atan2(b.z, b.x))
    .slice(0, total);
}

/** One column for each player in order of place, as tall as the points are. */
export function playerColumns(points: number[]): PlayerColumn[] {
  const most = Math.max(1, ...points);
  const spots = [...SUMMIT, ...gridSpots(Math.max(0, points.length - SUMMIT.length))];
  return points.map((value, i) => ({ ...spots[i]!, tall: 0.1 + TOP * (value / most) ** CURVE, radius: (WIDE / Math.sqrt(3)) * 0.97, seed: i }));
}

/** The height of the mountain at a place. */
export function groundAt(columns: PlayerColumn[], { x, z }: Spot): number {
  let [near, tall] = [Infinity, 0];
  for (const column of columns) {
    const away = Math.hypot(column.x - x, column.z - z);
    if (away < near) [near, tall] = [away, column.tall];
  }
  return tall;
}

/** Keeps the order from left to right, opens each gap that is too small, and moves the row back to its middle. */
export function apart(across: number[], gap: number): number[] {
  const order = across.map((x, i) => ({ x, i })).sort((a, b) => a.x - b.x);
  const moved: number[] = [];
  order.forEach(({ x }, k) => moved.push(k ? Math.max(x, moved[k - 1]! + gap) : x));
  const middle = (list: number[]): number => list.reduce((sum, x) => sum + x, 0) / list.length;
  const shift = middle(across) - middle(moved);
  const result = new Array<number>(across.length);
  order.forEach(({ i }, k) => { result[i] = moved[k]! + shift; });
  return result;
}

/** The turn that brings a group to the front, and the place of each player for that turn. */
export function spread(spots: Spot[], gap: number): { turn: number; places: Spot[] } {
  const around = spots.map(({ x, z }) => Math.atan2(x, z));
  const sum = (of: (angle: number) => number): number => around.reduce((total, angle) => total + of(angle), 0);
  const turn = -Math.atan2(sum(Math.sin), sum(Math.cos));
  const away = spots.map(({ x, z }) => Math.max(FRONT, Math.hypot(x, z)));
  const places = apart(around.map((angle, i) => Math.sin(angle + turn) * away[i]!), gap).map((x, i) => {
    const far = Math.max(away[i]!, Math.hypot(x, SHALLOW));
    const angle = Math.asin(x / far) - turn;
    return { x: Math.sin(angle) * far, z: Math.cos(angle) * far };
  });
  return { turn, places };
}
