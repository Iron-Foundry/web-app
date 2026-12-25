import { LAVA } from "@/components/lava/palette";
import { blobsOf, footAt } from "./liquidFlow";
import type { Fall, LavaShape } from "./liquidShape";

/** The part of a group that a canvas shows, in whole px from the top left of the group. */
export interface Part { left: number; top: number; width: number; height: number }

/** The heat where each colour of Home starts, from the dark edge to the core, and the place across a foot with that heat. */
const STARTS = [0.16, 0.24, 0.34, 0.48, 0.7, 0.98, 1.4];
const ACROSS: [across: number, heat: number][] = [[0, 1.6], [0.1, 1.4], [0.25, 0.98], [0.43, 0.7], [0.6, 0.48], [0.74, 0.34], [0.86, 0.24], [1.08, 0.16], [1.3, 0.07], [1.9, 0]];
const COLORS = [LAVA.base, ...LAVA.core.map(([, color]) => color)];
const STEPS = 512;
const HOTTEST = 2;
/** How far a liquid can be from the middle of its foot. */
const NEAR = 26;
/** How far a stream can wander from its own column. */
const WANDER = 45;

const smooth = (from: number, to: number, at: number): number => { const t = Math.min(1, Math.max(0, (at - from) / (to - from))); return t * t * (3 - 2 * t); };

/** The colour for each heat. A colour runs into the next one over a short way, so its edge is smooth. */
const RAMP = ((): Uint8ClampedArray => {
  const parts = COLORS.map((color) => [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16)));
  const ramp = new Uint8ClampedArray(STEPS * 4);
  for (let i = 0; i < STEPS; i++) {
    const heat = (i / STEPS) * HOTTEST;
    for (let channel = 0; channel < 3; channel++) ramp[i * 4 + channel] = parts.reduce((color, next, k) => (k ? color + (next[channel]! - color) * smooth(STARTS[k]! * 0.92, STARTS[k]! * 1.08, heat) : next[channel]!), 0);
    ramp[i * 4 + 3] = 255 * smooth(0.11, 0.19, heat);
  }
  return ramp;
})();

/** The heat across a foot, from its middle at 0. */
const FOOT_HEAT = Float32Array.from({ length: 200 }, (_, i) => {
  const at = i / 100;
  const k = ACROSS.findIndex(([across]) => across >= at);
  if (k < 1) return k ? 0 : ACROSS[0]![1];
  const [[a, hot], [b, cool]] = [ACROSS[k - 1]!, ACROSS[k]!];
  return hot + ((cool - hot) * (at - a)) / (b - a);
});

/** The columns that the blobs of a fall can reach. */
const reachOf = ({ x, streams }: Fall): [from: number, to: number] => [Math.min(x, ...streams.map((one) => one.x)) - WANDER, Math.max(x, ...streams.map((one) => one.x)) + WANDER];

/** Adds the heat of all blobs of the falls to `heat`. Blobs that overlap add up, so they stretch towards one another and merge. */
function addBlobs(heat: Float32Array, { left, top, width, height }: Part, falls: Fall[], seconds: number): void {
  for (const fall of falls) {
    if (fall.to < top - NEAR || fall.from > top + height + NEAR) continue;
    for (const blob of blobsOf(fall, seconds)) {
      const [x, y] = [blob.x - left, blob.y - top];
      for (let row = Math.max(0, Math.ceil(y - blob.down)); row < height && row <= y + blob.down; row++) {
        const down = ((row - y) / blob.down) ** 2;
        for (let column = Math.max(0, Math.ceil(x - blob.across)); column < width && column <= x + blob.across; column++) {
          const inside = 1 - down - ((column - x) / blob.across) ** 2;
          if (inside > 0) heat[row * width + column]! += blob.heat * inside * inside;
        }
      }
    }
  }
}

/** Colours the lava of a part into `pixels`. `heat` is room for one number a pixel. */
export function fillLiquid(pixels: Uint8ClampedArray, heat: Float32Array, part: Part, { feet, falls }: LavaShape, seconds: number): void {
  const { left, top, width, height } = part;
  heat.fill(0);
  pixels.fill(0);
  addBlobs(heat, part, falls, seconds);
  const colorPixel = (at: number, pressed: number, foot: number): void => {
    const blobs = pressed ? 1.35 * (1 - Math.exp(-pressed)) : 0;
    const from = Math.min(STEPS - 1, Math.floor((Math.sqrt(blobs * blobs + foot * foot) / HOTTEST) * STEPS)) * 4;
    for (let channel = 0; channel < 4; channel++) pixels[at * 4 + channel] = RAMP[from + channel]!;
  };
  for (const fall of falls) {
    const [first, last] = reachOf(fall);
    for (let row = Math.max(0, Math.floor(fall.from - top)); row < Math.min(height, fall.to - top); row++) {
      for (let column = Math.max(0, Math.floor(first - left)); column < Math.min(width, last - left); column++) if (heat[row * width + column]) colorPixel(row * width + column, heat[row * width + column]!, 0);
    }
  }
  for (const foot of feet) {
    if (foot.level < top - NEAR || foot.level > top + height + NEAR) continue;
    for (let column = 0; column < width; column++) {
      const x = column + left;
      const { y, w } = footAt(foot, x, seconds);
      const stir = 1 + 0.13 * Math.sin(x * 0.055 - seconds * 1.9 + foot.seed) + 0.08 * Math.sin(x * 0.13 - seconds * 2.7);
      for (let row = Math.max(0, Math.floor(foot.level - NEAR - top)); row < Math.min(height, foot.level + NEAR - top); row++) {
        const across = Math.abs(row + top - y) / w;
        const own = FOOT_HEAT[Math.min(199, Math.floor((across < 0.8 ? across * stir : across) * 100))]!;
        const pressed = heat[row * width + column]!;
        if (own || pressed) colorPixel(row * width + column, pressed, own);
      }
    }
  }
}

interface Sheet { canvas: HTMLCanvasElement; image: ImageData; heat: Float32Array }
const sheets = new WeakMap<HTMLCanvasElement, Sheet>();

/** Draws the lava of one row on its canvas. The context is in the px of the group. */
export function paintLiquid(ctx: CanvasRenderingContext2D, part: Part, shape: LavaShape, seconds: number): void {
  let sheet = sheets.get(ctx.canvas);
  if (sheet?.canvas.width !== part.width || sheet.canvas.height !== part.height) {
    const canvas = document.createElement("canvas");
    Object.assign(canvas, { width: part.width, height: part.height });
    sheet = { canvas, image: new ImageData(part.width, part.height), heat: new Float32Array(part.width * part.height) };
    sheets.set(ctx.canvas, sheet);
  }
  fillLiquid(sheet.image.data, sheet.heat, part, shape, seconds);
  sheet.canvas.getContext("2d")!.putImageData(sheet.image, 0, 0);
  ctx.drawImage(sheet.canvas, part.left, part.top);
}
