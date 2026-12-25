import type { StreamPoint } from "@/components/lava/streamLine";
import type { LavaShape } from "./liquidShape";

/** One cell of the light for this many px. The light is so soft that the browser can scale it up. */
const CELL = 4;
/** The width of one blur pass, in cells to each side. Three passes give an even round falloff. */
const SPREAD = 7;
/** The light goes on under the last row for this many px. The height of `.fx-warmth` in frenzy-board.css must match it. */
export const BLEED = 56;
const STRENGTH = 0.55;
const MOST = 0.24;
const COLOR = [255, 106, 26] as const;

const made = new WeakMap<LavaShape, HTMLCanvasElement>();

/** Marks the cells that the lava covers. Lines that lie over one another count once, so the light stays even. */
function lavaCells(lines: StreamPoint[][], columns: number, rows: number): Float32Array {
  const cells = new Float32Array(columns * rows);
  for (const { x, y, w } of lines.flat()) {
    const reach = Math.max(1, w / CELL);
    for (let row = Math.floor(y / CELL - reach); row <= y / CELL + reach; row++) {
      for (let column = Math.floor(x / CELL - reach); column <= x / CELL + reach; column++) {
        if (row >= 0 && row < rows && column >= 0 && column < columns && Math.hypot(column - x / CELL, row - y / CELL) <= reach) cells[row * columns + column] = 1;
      }
    }
  }
  return cells;
}

/** One blur pass over `count` lines that lie `next` apart, along their `length` cells that lie `step` apart. */
function blurred(cells: Float32Array, length: number, step: number, count: number, next: number): Float32Array {
  const out = new Float32Array(cells.length);
  for (let line = 0; line < count; line++) {
    const at = (i: number): number => (i < 0 || i >= length ? 0 : cells[line * next + i * step]!);
    let sum = 0;
    for (let i = -SPREAD; i <= SPREAD; i++) sum += at(i);
    for (let i = 0; i < length; i++) {
      out[line * next + i * step] = sum / (SPREAD * 2 + 1);
      sum += at(i + SPREAD + 1) - at(i - SPREAD);
    }
  }
  return out;
}

const eased = (part: number): number => { const t = Math.min(1, Math.max(0, part)); return t * t * (3 - 2 * t); };

/** The light of a whole group as one image, so no row, line or stream shows a seam in it. */
function warmthOf(shape: LavaShape, width: number, height: number): HTMLCanvasElement {
  const [columns, rows] = [Math.ceil(width / CELL), Math.ceil((height + BLEED) / CELL)];
  let light = lavaCells(shape.lines, columns, rows);
  for (let pass = 0; pass < 3; pass++) light = blurred(blurred(light, columns, 1, rows, columns), rows, columns, columns, 1);
  const canvas = document.createElement("canvas");
  Object.assign(canvas, { width: columns, height: rows });
  const image = new ImageData(columns, rows);
  const side = Math.min(60, width * 0.15) / CELL;
  light.forEach((value, i) => {
    const [column, row] = [i % columns, Math.floor(i / columns)];
    const edge = eased(Math.min(column, columns - 1 - column) / side) * eased((rows - 1 - row) / (BLEED / CELL));
    image.data.set([...COLOR, 255 * edge * MOST * (1 - Math.exp((-value * STRENGTH) / MOST))], i * 4);
  });
  canvas.getContext("2d")!.putImageData(image, 0, 0);
  return canvas;
}

/** Draws the part of the light that lies in one row, on the canvas of its own under the lava. `left` and `top` are the place of the row in its group. */
export function paintWarmth(canvas: HTMLCanvasElement, shape: LavaShape, group: { width: number; height: number }, row: { left: number; top: number; width: number; height: number }): void {
  let light = made.get(shape);
  if (!light) made.set(shape, (light = warmthOf(shape, group.width, group.height)));
  Object.assign(canvas, { width: Math.round(row.width), height: Math.round(row.height) });
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(light, -row.left, -row.top, light.width * CELL, light.height * CELL);
}
