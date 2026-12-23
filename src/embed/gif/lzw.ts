/** The LZW packing of GIF image data, with codes of 9 to 12 bits over 256 colours. */

const COLOUR_BITS = 8;
const CLEAR = 1 << COLOUR_BITS;
const END = CLEAR + 1;
const CODE_LIMIT = 4096;

/** One slot for each pair of a code and the colour after it. A slot of an older table holds an older age, so a new table needs no clearing. */
const followers = new Int32Array(CODE_LIMIT << COLOUR_BITS);
const AGE_LIMIT = 1 << 18;
let age = 0;

function nextAge(): number {
  age += 1;
  if (age === AGE_LIMIT) {
    followers.fill(0);
    age = 1;
  }
  return age;
}

export function packPixels(pixels: Uint8Array): Uint8Array {
  let out = new Uint8Array(Math.max(64, pixels.length >> 2));
  let size = 0;
  let held = 0;
  let heldBits = 0;
  let width = COLOUR_BITS + 1;
  const write = (code: number): void => {
    held |= code << heldBits;
    heldBits += width;
    while (heldBits >= 8) {
      if (size === out.length) {
        const grown = new Uint8Array(out.length * 2);
        grown.set(out);
        out = grown;
      }
      out[size++] = held & 255;
      held >>>= 8;
      heldBits -= 8;
    }
  };

  let stamp = nextAge() << 12;
  let next = END + 1;
  write(CLEAR);
  let run = pixels[0]!;
  for (let i = 1; i < pixels.length; i += 1) {
    const colour = pixels[i]!;
    const slot = (run << COLOUR_BITS) | colour;
    const known = followers[slot]!;
    if ((known & ~(CODE_LIMIT - 1)) === stamp) {
      run = known & (CODE_LIMIT - 1);
      continue;
    }
    write(run);
    run = colour;
    if (next === CODE_LIMIT) {
      write(CLEAR);
      stamp = nextAge() << 12;
      next = END + 1;
      width = COLOUR_BITS + 1;
      continue;
    }
    followers[slot] = stamp | next;
    if (next === 1 << width) width += 1;
    next += 1;
  }
  write(run);
  write(END);
  if (heldBits > 0) {
    width = 8 - heldBits;
    write(0);
  }
  return out.subarray(0, size);
}

export function unpackPixels(packed: Uint8Array, count: number): Uint8Array {
  const pixels = new Uint8Array(count);
  const before = new Uint16Array(CODE_LIMIT);
  const last = new Uint8Array(CODE_LIMIT);
  const length = new Uint16Array(CODE_LIMIT);
  for (let colour = 0; colour < CLEAR; colour += 1) {
    last[colour] = colour;
    length[colour] = 1;
  }
  let width = COLOUR_BITS + 1;
  let next = END + 1;
  let previous = -1;
  let held = 0;
  let heldBits = 0;
  let at = 0;
  let filled = 0;
  while (filled < count) {
    while (heldBits < width) {
      if (at === packed.length) throw new Error("The GIF image data ends too early");
      held |= packed[at++]! << heldBits;
      heldBits += 8;
    }
    const code = held & ((1 << width) - 1);
    held >>>= width;
    heldBits -= width;
    if (code === CLEAR) {
      width = COLOUR_BITS + 1;
      next = END + 1;
      previous = -1;
      continue;
    }
    if (code === END) throw new Error("The GIF image data ends too early");
    if (code > next || (code === next && previous < 0)) throw new Error("The GIF image data is damaged");
    const isNew = code === next;
    const source = isNew ? previous : code;
    const long = length[source]!;
    let step = source;
    for (let spot = filled + long - 1; spot >= filled; spot -= 1) {
      if (spot < count) pixels[spot] = last[step]!;
      step = before[step]!;
    }
    const first = pixels[filled]!;
    filled += long;
    if (isNew && filled < count) pixels[filled] = first;
    if (isNew) filled += 1;
    if (previous >= 0 && next < CODE_LIMIT) {
      before[next] = previous;
      last[next] = first;
      length[next] = length[previous]! + 1;
      next += 1;
      if (next === 1 << width && width < 12) width += 1;
    }
    previous = code;
  }
  return pixels;
}
