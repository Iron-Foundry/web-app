import { NO_COLOUR, type Gif, type GifFrame } from "./gifFile";

/** Less cover than this is no text. */
const FAINT = 8;
const CHANNELS = [0, 1, 2] as const;

type Colour = [number, number, number];

/** The colour numbers no frame uses. The text takes its colours from these. */
function freeColours({ frames }: Gif): number[] {
  const used = new Uint8Array(256);
  for (const { pixels, clear } of frames) {
    for (const colour of pixels) used[colour] = 1;
    if (clear !== NO_COLOUR) used[clear] = 1;
  }
  return Array.from(used.keys()).filter((colour) => !used[colour]);
}

/** Splits the colours at the middle of their widest channel until there are `most` groups, and gives the average of each group. */
function fewColours(colours: Colour[], most: number): Colour[] {
  const spread = (group: Colour[]): { channel: number; size: number } => CHANNELS
    .map((channel) => {
      let [low, high] = [255, 0];
      for (const colour of group) {
        low = Math.min(low, colour[channel]);
        high = Math.max(high, colour[channel]);
      }
      return { channel, size: high - low };
    })
    .reduce((a, b) => (b.size > a.size ? b : a));
  const groups = colours.length ? [{ colours, ...spread(colours) }] : [];
  while (groups.length < most) {
    groups.sort((a, b) => b.size - a.size);
    const widest = groups[0];
    if (!widest || widest.size === 0) break;
    const sorted = widest.colours.toSorted((a, b) => a[widest.channel]! - b[widest.channel]!);
    const middle = sorted.length >> 1;
    const halves = [sorted.slice(0, middle), sorted.slice(middle)];
    groups.splice(0, 1, ...halves.map((half) => ({ colours: half, ...spread(half) })));
  }
  return groups.map(({ colours: group }) => CHANNELS.map((channel) => Math.round(group.reduce((sum, colour) => sum + colour[channel], 0) / group.length)) as Colour);
}

function nearestColour(table: Uint8Array, numbers: number[], [red, green, blue]: Colour): number {
  let best = numbers[0]!;
  let least = Infinity;
  for (const number of numbers) {
    const far = (table[number * 3]! - red) ** 2 + (table[number * 3 + 1]! - green) ** 2 + (table[number * 3 + 2]! - blue) ** 2;
    if (far < least) [best, least] = [number, far];
  }
  return best;
}

/** The text over the first frame, as one colour for each covered pixel. */
function blendedText({ width, height, table, frames }: Gif, text: Uint8Array): Map<number, Colour> {
  const first = frames[0]!;
  const blended = new Map<number, Colour>();
  for (let spot = 0; spot < width * height; spot += 1) {
    const cover = text[spot * 4 + 3]!;
    if (cover < FAINT) continue;
    const under = first.pixels[spot]! * 3;
    blended.set(spot, CHANNELS.map((channel) => Math.round((text[spot * 4 + channel]! * cover + table[under + channel]! * (255 - cover)) / 255)) as Colour);
  }
  return blended;
}

/** A copy of the frame in which the covered pixels show the frame before. */
function stillUnder(frame: GifFrame, width: number, covered: Uint8Array): GifFrame {
  const pixels = frame.pixels.slice();
  for (let y = 0; y < frame.height; y += 1) {
    const [from, row] = [(frame.top + y) * width + frame.left, y * frame.width];
    for (let x = 0; x < frame.width; x += 1) if (covered[from + x]) pixels[row + x] = frame.clear;
  }
  return { ...frame, pixels };
}

/** Puts a text layer of RGBA pixels, with colours not multiplied by their cover, on a loop. The text stands on the first frame, and the pixels under it stay still. */
export function captionLoop(loop: Gif, text: Uint8Array): Gif {
  const { width, height, frames } = loop;
  const [first, ...rest] = frames;
  if (text.length !== width * height * 4) throw new Error("The text layer and the loop differ in size");
  if (!first || first.pixels.length !== width * height) throw new Error("The first frame of a baked loop covers the whole card");
  if (rest.some(({ clear }) => clear === NO_COLOUR)) throw new Error("A baked loop needs a clear colour in each later frame");

  const blended = blendedText(loop, text);
  const free = freeColours(loop);
  const table = loop.table.slice();
  const added = fewColours([...blended.values()], free.length);
  added.forEach((colour, i) => table.set(colour, free[i]! * 3));
  const clears = new Set(frames.map(({ clear }) => clear));
  const spare = new Set(free.slice(added.length));
  const numbers = Array.from({ length: 256 }, (_, number) => number).filter((number) => !clears.has(number) && !spare.has(number));

  const covered = new Uint8Array(width * height);
  const start = first.pixels.slice();
  const nearest = new Map<number, number>();
  for (const [spot, colour] of blended) {
    const key = (colour[0] << 16) | (colour[1] << 8) | colour[2];
    if (!nearest.has(key)) nearest.set(key, nearestColour(table, numbers, colour));
    start[spot] = nearest.get(key)!;
    covered[spot] = 1;
  }
  return { ...loop, table, frames: [{ ...first, pixels: start }, ...rest.map((frame) => stillUnder(frame, width, covered))] };
}
