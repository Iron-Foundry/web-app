import { hash, noise } from "@/components/lava/palette";
import { SPACING } from "./lavaLine";
import type { Fall, Foot, Stream } from "./liquidShape";

export interface Blob { x: number; y: number; across: number; down: number; heat: number }
interface Birth { born: number; size: number; speed: number; hang: number }

/** The speed of the main stream, in px per second. */
const MAIN_SPEED = 58;
const MAIN_EVERY = 0.13;

const hump = (distance: number, reach: number): number => Math.exp(-((distance / reach) ** 2));
const eased = (part: number): number => { const t = Math.min(1, Math.max(0, part)); return t * t * (3 - 2 * t); };

/** How far a blob is after a time. It wells out slowly, and then runs at its own speed, as thick lava does. */
const fallen = (age: number, speed: number, hang: number): number => speed * (age - hang * (1 - Math.exp(-age / hang)));

/** The blobs of the main stream that can still be on their way. It swells, and thins until it almost tears. */
function mainBirths(stream: Stream, seconds: number, longest: number): Birth[] {
  const found: Birth[] = [];
  for (let k = Math.floor((seconds - longest) / MAIN_EVERY); k * MAIN_EVERY <= seconds; k++) {
    const born = (k + 0.6 * hash(k % 4999, stream.seed)) * MAIN_EVERY;
    found.push({ born, size: stream.thick * (0.45 + 0.85 * noise(born * 0.9, stream.seed + 1)), speed: MAIN_SPEED, hang: 0.9 });
  }
  return found;
}

/** The blobs of a drip: a heavy one that leads, and a tail that is slower, stretches and tears into beads. */
function dripBirths(stream: Stream, seconds: number, longest: number): Birth[] {
  const every = 2.4 + 2.4 * hash(stream.seed, 402);
  const found: Birth[] = [];
  for (let n = Math.floor((seconds - longest) / every) - 1; n * every <= seconds; n++) {
    const own = (salt: number): number => hash(n % 997, stream.seed + salt);
    if (own(3) < 0.15) continue;
    const start = (n + 0.8 * own(4)) * every;
    const lead = stream.thick * (0.75 + 0.65 * own(5));
    const tail = 4 + Math.floor(own(6) * 7);
    for (let i = 0; i <= tail; i++) {
      const size = i ? lead * (0.78 - 0.5 * (i / tail)) * (0.8 + 0.4 * own(10 + i)) : lead;
      found.push({ born: start + i * (0.12 + 0.07 * own(7)), size, speed: 26 + 5 * size + 8 * own(8), hang: 1.1 + 0.7 * own(9) });
    }
  }
  return found;
}

/** All blobs of a fall at a moment. The path they follow wanders, so a stream is never a straight column. */
export function blobsOf(fall: Fall, seconds: number): Blob[] {
  const height = fall.to - fall.from;
  return fall.streams.flatMap((stream) => {
    const { seed, isMain } = stream;
    const births = isMain ? mainBirths(stream, seconds, height / MAIN_SPEED + 1.5) : dripBirths(stream, seconds, height / 26 + 4);
    return births.flatMap(({ born, size, speed, hang }): Blob[] => {
      const age = seconds - born;
      if (age <= 0) return [];
      const y = fall.from + fallen(age, speed, hang);
      const grown = eased(age / 0.9) * eased((fall.to + 5 - y) / 16);
      if (grown <= 0) return [];
      const across = Math.min(size * 1.35 * (0.5 + 0.5 * grown), fall.room / 2);
      const down = across * (1 + 0.55 * (1 - Math.exp(-age / hang)));
      const part = (y - fall.from) / height;
      const mouth = (noise(born * 0.14, seed + 20) - 0.5) * Math.min(24, fall.room * 0.12);
      const bend = (noise(y * 0.022 - seconds * 0.28, seed + 21) - 0.5) * Math.min(22, fall.room * 0.14) * Math.sin(Math.PI * Math.min(1, part));
      const x = stream.x + mouth + bend;
      const most = fall.room / 2 - across;
      return [{ x: y > fall.top && y < fall.end ? fall.x + Math.max(-most, Math.min(most, x - fall.x)) : x, y, across, down, heat: grown }];
    });
  });
}

/** The middle and the half width of a foot at a place. Waves of several lengths run through it, and it heaves where lava leaves and lands. */
export function footAt({ level, line, seed, out, into }: Foot, x: number, seconds: number): { y: number; w: number } {
  const { y, w } = line[Math.min(line.length - 1, Math.max(0, Math.round(x / SPACING)))]!;
  let half = w * (1 + 0.24 * Math.sin(x * 0.016 - seconds * 0.8 + seed) + 0.15 * Math.sin(x * 0.043 - seconds * 1.4 + seed * 2) + 0.09 * Math.sin(x * 0.09 + seconds * 1.1));
  if (out) half += w * 0.3 * hump(x - out.x, 34) * (0.7 + 0.3 * Math.sin(seconds * 1.7 + seed));
  if (into) half += w * 0.35 * hump(x - into.x, 28) * (0.6 + 0.4 * Math.sin(seconds * 2.3 + seed));
  half = Math.min(17, half);
  const middle = y + 1.8 * Math.sin(x * 0.021 - seconds * 0.9 + seed) + 1.2 * Math.sin(x * 0.047 + seconds * 0.6);
  return { y: Math.min(middle, level + 14 - half), w: half };
}
