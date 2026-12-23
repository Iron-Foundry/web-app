import { describe, expect, test } from "bun:test";
import { captionLoop } from "@/embed/gif/caption";
import { readGif, writeGif, type Gif, type GifFrame } from "@/embed/gif/gifFile";
import { openLoop, packLoop } from "@/embed/gif/loopFile";
import { packPixels, unpackPixels } from "@/embed/gif/lzw";
import { brotliCompressSync, brotliDecompressSync } from "zlib";

const [WIDTH, HEIGHT, CLEAR] = [8, 4, 255];
const TEXT_SPOT = 9;

/** A repeatable run of colour numbers that never packs well. */
function noise(count: number, colours: number): Uint8Array {
  let seed = 7;
  return Uint8Array.from({ length: count }, () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return (seed >> 8) % colours;
  });
}

function frame(colour: number, box: Partial<GifFrame> = {}): GifFrame {
  const { width = WIDTH, height = HEIGHT } = box;
  return { left: 0, top: 0, width, height, delay: 5, clear: CLEAR, pixels: new Uint8Array(width * height).fill(colour), ...box };
}

function loop(): Gif {
  const table = new Uint8Array(768);
  table.set([10, 10, 10, 200, 80, 0, 90, 20, 0]);
  return { width: WIDTH, height: HEIGHT, table, frames: [frame(0), frame(1), frame(2, { left: 1, top: 1, width: 3, height: 2 })] };
}

function whiteDot(cover: number): Uint8Array {
  const text = new Uint8Array(WIDTH * HEIGHT * 4);
  text.set([255, 255, 255, cover], TEXT_SPOT * 4);
  return text;
}

const colourAt = ({ table, frames }: Gif, spot: number): number[] => [...table.slice(frames[0]!.pixels[spot]! * 3, frames[0]!.pixels[spot]! * 3 + 3)];

describe("the packing", () => {
  test.each([
    ["one pixel", new Uint8Array([3])],
    ["one long run", new Uint8Array(20_000).fill(4)],
    ["a full code table", noise(60_000, 256)],
    ["few colours", noise(60_000, 3)],
  ])("gives back %s", (_, pixels) => {
    expect(unpackPixels(packPixels(pixels), pixels.length)).toEqual(pixels);
  });

  test("refuses data that ends early", () => {
    const packed = packPixels(noise(500, 256));
    expect(() => unpackPixels(packed.subarray(0, 40), 500)).toThrow("ends too early");
  });
});

test("a written loop reads back the same", async () => {
  expect(readGif(await writeGif(loop()))).toEqual(loop());
});

describe("a stored loop", () => {
  test("opens with whole frames of changes", () => {
    const { frames, ...rest } = openLoop(packLoop(loop()));
    expect(rest).toEqual({ width: WIDTH, height: HEIGHT, table: loop().table });
    expect(frames.map(({ pixels }) => [...new Set(pixels)])).toEqual([[0], [1], [CLEAR, 2]]);
    expect(frames[2]!.pixels.indexOf(2)).toBe(WIDTH + 1);
  });

  test("refuses a file that is cut", () => {
    const cut = brotliCompressSync(brotliDecompressSync(packLoop(loop())).subarray(0, 800));
    expect(() => openLoop(cut)).toThrow("damaged");
  });
});

describe("the caption", () => {
  test("blends the text over the first frame", () => {
    expect(colourAt(captionLoop(loop(), whiteDot(255)), TEXT_SPOT)).toEqual([255, 255, 255]);
    expect(colourAt(captionLoop(loop(), whiteDot(51)), TEXT_SPOT)).toEqual([59, 59, 59]);
  });

  test("keeps the pixels under it still", () => {
    const { frames } = captionLoop(loop(), whiteDot(255));
    expect(frames[1]!.pixels.indexOf(CLEAR)).toBe(TEXT_SPOT);
    expect([...frames[2]!.pixels]).toEqual([CLEAR, 2, 2, 2, 2, 2]);
  });

  test("leaves the baked loop unchanged", () => {
    const baked = loop();
    captionLoop(baked, whiteDot(255));
    expect(baked).toEqual(loop());
  });

  test("refuses a layer of another size", () => {
    expect(() => captionLoop(loop(), new Uint8Array(4))).toThrow("differ in size");
  });
});
