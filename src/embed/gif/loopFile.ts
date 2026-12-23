/** The stored form of a baked loop: all frames whole, under brotli. It is half the size of the same loop as a GIF. */
import { brotliCompressSync, brotliDecompressSync, constants } from "zlib";
import { NO_COLOUR, type Gif, type GifFrame } from "./gifFile";

/** Width, height, number of frames, delay and clear colour, two bytes each, then the colour table. */
const HEAD_WORDS = 5;
const HEAD = HEAD_WORDS * 2;
const TABLE = 768;
/** The window reaches back over many frames, where the still parts of the art repeat. */
const PACKING = { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_LGWIN]: 24 };

function drawOver(view: Uint8Array, width: number, frame: GifFrame): void {
  for (let y = 0; y < frame.height; y += 1) {
    const [to, from] = [(frame.top + y) * width + frame.left, y * frame.width];
    for (let x = 0; x < frame.width; x += 1) {
      const colour = frame.pixels[from + x]!;
      if (colour !== frame.clear) view[to + x] = colour;
    }
  }
}

export function packLoop({ width, height, table, frames }: Gif): Buffer {
  const clear = frames.find((frame) => frame.clear !== NO_COLOUR)?.clear;
  if (clear === undefined) throw new Error("A loop needs a clear colour");
  const size = width * height;
  const raw = Buffer.alloc(HEAD + TABLE + size * frames.length);
  [width, height, frames.length, frames[0]!.delay, clear].forEach((value, i) => raw.writeUInt16LE(value, i * 2));
  raw.set(table, HEAD);
  const view = new Uint8Array(size);
  frames.forEach((frame, i) => {
    drawOver(view, width, frame);
    raw.set(view, HEAD + TABLE + i * size);
  });
  return brotliCompressSync(raw, { params: { ...PACKING, [constants.BROTLI_PARAM_SIZE_HINT]: raw.length } });
}

/** The pixels of a frame, with the clear colour where the frame before is the same. */
function changedPixels(frame: Uint8Array, before: Uint8Array, clear: number): Uint8Array {
  const changed = new Uint8Array(frame.length);
  for (let spot = 0; spot < frame.length; spot += 1) changed[spot] = frame[spot] === before[spot] ? clear : frame[spot]!;
  return changed;
}

export function openLoop(packed: Uint8Array): Gif {
  const raw = brotliDecompressSync(packed);
  const [width, height, count, delay, clear] = Array.from({ length: HEAD_WORDS }, (_, i) => raw.readUInt16LE(i * 2)) as [number, number, number, number, number];
  const size = width * height;
  if (raw.length !== HEAD + TABLE + size * count) throw new Error("The loop file is damaged");
  const whole = (i: number): Uint8Array => raw.subarray(HEAD + TABLE + i * size, HEAD + TABLE + (i + 1) * size);
  const frames = Array.from({ length: count }, (_, i): GifFrame => ({
    left: 0, top: 0, width, height, delay, clear, pixels: i ? changedPixels(whole(i), whole(i - 1), clear) : Uint8Array.from(whole(0)),
  }));
  return { width, height, table: Uint8Array.from(raw.subarray(HEAD, HEAD + TABLE)), frames };
}
