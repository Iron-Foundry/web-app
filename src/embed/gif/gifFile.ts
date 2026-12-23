import { packPixels, unpackPixels } from "./lzw";

export const NO_COLOUR = -1;
const TABLE_SIZE = 256;
const IMAGE = 0x2c;
const EXTENSION = 0x21;
const TRAILER = 0x3b;
const GRAPHIC_CONTROL = 0xf9;

/** One frame: the box it covers, and a colour number for each pixel of that box. */
export interface GifFrame {
  left: number;
  top: number;
  width: number;
  height: number;
  /** In hundredths of a second. */
  delay: number;
  /** The colour number that leaves the frame before in view, or NO_COLOUR. */
  clear: number;
  pixels: Uint8Array;
}

export interface Gif {
  width: number;
  height: number;
  /** 256 colours of three bytes. */
  table: Uint8Array;
  frames: GifFrame[];
}

const word = (bytes: Uint8Array, at: number): number => bytes[at]! | (bytes[at + 1]! << 8);

/** Joins the sub-blocks from `at`, and tells where the next block starts. */
function readBlocks(bytes: Uint8Array, at: number): { data: Uint8Array; end: number } {
  let total = 0;
  let end = at;
  while (bytes[end]) {
    total += bytes[end]!;
    end += bytes[end]! + 1;
  }
  const data = new Uint8Array(total);
  for (let from = at, to = 0; from < end; from += bytes[from]! + 1) {
    data.set(bytes.subarray(from + 1, from + 1 + bytes[from]!), to);
    to += bytes[from]!;
  }
  return { data, end: end + 1 };
}

function readFrame(bytes: Uint8Array, at: number, timing: Pick<GifFrame, "delay" | "clear">): { frame: GifFrame; end: number } {
  const [left, top, width, height] = [1, 3, 5, 7].map((offset) => word(bytes, at + offset)) as [number, number, number, number];
  if (bytes[at + 9]! & 0xc0) throw new Error("A baked loop has one colour table and no interlaced frame");
  if (bytes[at + 10] !== 8) throw new Error("A baked loop has 256 colours");
  const { data, end } = readBlocks(bytes, at + 11);
  return { frame: { left, top, width, height, ...timing, pixels: unpackPixels(data, width * height) }, end };
}

/** Reads a baked loop: one table of 256 colours for all frames. */
export function readGif(bytes: Uint8Array): Gif {
  if (String.fromCharCode(...bytes.subarray(0, 3)) !== "GIF" || (bytes[10]! & 0x87) !== 0x87) throw new Error("Not a GIF with a table of 256 colours");
  const gif: Gif = { width: word(bytes, 6), height: word(bytes, 8), table: bytes.slice(13, 13 + TABLE_SIZE * 3), frames: [] };
  let timing = { delay: 0, clear: NO_COLOUR };
  let at = 13 + TABLE_SIZE * 3;
  while (bytes[at] !== TRAILER) {
    if (bytes[at] === IMAGE) {
      const { frame, end } = readFrame(bytes, at, timing);
      gif.frames.push(frame);
      at = end;
    } else if (bytes[at] === EXTENSION) {
      if (bytes[at + 1] === GRAPHIC_CONTROL) timing = { delay: word(bytes, at + 4), clear: bytes[at + 3]! & 1 ? bytes[at + 6]! : NO_COLOUR };
      at = readBlocks(bytes, at + 2).end;
    } else {
      throw new Error(`Unknown GIF block at byte ${at}`);
    }
  }
  return gif;
}

const bytesOf = (value: number): [number, number] => [value & 255, value >> 8];

function frameBytes({ left, top, width, height, delay, clear, pixels }: GifFrame): Uint8Array {
  const packed = packPixels(pixels);
  const blocks = Math.ceil(packed.length / 255);
  const keepInView = 1 << 2;
  const head = [
    EXTENSION, GRAPHIC_CONTROL, 4, keepInView | (clear === NO_COLOUR ? 0 : 1), ...bytesOf(delay), Math.max(0, clear), 0,
    IMAGE, ...bytesOf(left), ...bytesOf(top), ...bytesOf(width), ...bytesOf(height), 0, 8,
  ];
  const out = new Uint8Array(head.length + packed.length + blocks + 1);
  out.set(head);
  let at = head.length;
  for (let from = 0; from < packed.length; from += 255) {
    const part = packed.subarray(from, from + 255);
    out[at] = part.length;
    out.set(part, at + 1);
    at += part.length + 1;
  }
  return out;
}

const LOOP_FOREVER = [EXTENSION, 0xff, 11, ...Buffer.from("NETSCAPE2.0"), 3, 1, 0, 0, 0];

const nextTurn = (): Promise<void> => new Promise((done) => setTimeout(done, 0));

/** Writes a GIF that repeats without end. It gives way between frames, so other requests do not wait for the whole file. */
export async function writeGif({ width, height, table, frames }: Gif): Promise<Buffer> {
  const parts: Uint8Array[] = [
    Uint8Array.from([...Buffer.from("GIF89a"), ...bytesOf(width), ...bytesOf(height), 0xf7, 0, 0]),
    table,
    Uint8Array.from(LOOP_FOREVER),
  ];
  for (const frame of frames) {
    parts.push(frameBytes(frame));
    await nextTurn();
  }
  parts.push(Uint8Array.of(TRAILER));
  return Buffer.concat(parts);
}
