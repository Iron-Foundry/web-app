import { hash } from "@/components/lava/palette";
import type { StreamPoint } from "@/components/lava/streamLine";
import { lavaLine, SPACING, thinEnds } from "./lavaLine";

/** A row of a group, from the top of the group: its foot, and the empty place where lava can cross it. `room` is free with `x` in its middle. */
export interface RowSpace { bottom: number; crossing: { x: number; room: number } | null }

/** One stream of blobs. The main one never stops, and the others come in bursts. */
export interface Stream { x: number; thick: number; isMain: boolean; seed: number }
/** The overflow from one foot to the next. Beside the content, from `top` to `end`, it stays inside `room`. */
export interface Fall { x: number; room: number; top: number; end: number; from: number; to: number; streams: Stream[] }
/** The lava in the foot of a row. `out` leaves it, and `into` lands in it. */
export interface Foot { level: number; line: StreamPoint[]; seed: number; out: Fall | null; into: Fall | null }

/** The lava of a group of rows. The embers and the warm light come from `lines`: the feet, and then the streams. `heights` holds how far the embers of each line can rise. */
export interface LavaShape { feet: Foot[]; falls: Fall[]; lines: StreamPoint[][]; heights: number[] }

/** The middle of the lava above the foot of its row. */
const LIFT = 15;

function streamsOf(x: number, room: number, half: number, row: number): Stream[] {
  const own = (salt: number): number => hash(row, 300 + salt);
  const count = room < 30 ? 0 : room < 90 ? 1 : 2 + Math.round(own(7));
  const slot = Math.min(room * 0.8, 170) / (count + 1);
  const main = Math.floor(own(8) * (count + 1));
  return Array.from({ length: count + 1 }, (_, i) => ({ x: x + (i - count / 2) * slot + (count ? (own(10 + i) - 0.5) * slot * 0.5 : 0), thick: half * (i === main ? 1 : 0.42 + 0.3 * own(30 + i)), isMain: i === main, seed: row * 11 + i * 3 + 5 }));
}

/** Where a stream lies most of the time, for the warm light and the embers. */
const restingLine = ({ from, to }: Fall, { x, thick, isMain }: Stream): StreamPoint[] =>
  Array.from({ length: Math.ceil(((to - from) * (isMain ? 1 : 0.6)) / SPACING) }, (_, i) => ({ x, y: from + i * SPACING, nx: -1, ny: 0, w: thick }));

/** The lava of a group: one in the foot of each row, and the overflow to the next one. */
export function liquidShape(width: number, rows: RowSpace[]): LavaShape {
  const full = Math.min(10, Math.max(5, width * 0.022));
  const level = (row: number): number => rows[row]!.bottom - LIFT;
  const heightOf = (row: number): number => level(row) - (row ? rows[row - 1]!.bottom : 0);
  const lines = rows.map((_, row) => lavaLine([[2, level(row)], [width - 2, level(row)]], row * 7 + 1, (at) => full * thinEnds(at, 0.12)));
  const into = rows.map(({ crossing }, row): Fall | null => (row && crossing ? { ...crossing, top: rows[row - 1]!.bottom + 6, end: level(row) - 23, from: level(row - 1), to: level(row), streams: streamsOf(crossing.x, crossing.room, Math.min(full * 0.85, crossing.room * 0.36), row) } : null));
  const falls = into.filter((fall) => fall !== null);
  return {
    feet: lines.map((line, row): Foot => ({ level: level(row), line, seed: row * 7 + 1, out: into[row + 1] ?? null, into: into[row]! })),
    falls,
    lines: [...lines, ...falls.flatMap((fall) => fall.streams.map((stream) => restingLine(fall, stream)))],
    heights: [...rows.map((_, row) => heightOf(row)), ...into.flatMap((fall, row) => (fall ? fall.streams.map(() => heightOf(row) * 0.45) : []))],
  };
}
