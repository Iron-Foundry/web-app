import { noise } from "@/components/lava/palette";
import type { StreamPoint } from "@/components/lava/streamLine";

type Point = [x: number, y: number];

/** The distance between two points of a line, in px. */
export const SPACING = 3;

/** A level line of lava in even steps, which sways a little. `width` gives its half width for a place from 0 to 1. */
export function lavaLine([from, to]: [Point, Point], seed: number, width: (at: number) => number): StreamPoint[] {
  const [across, down] = [to[0] - from[0], to[1] - from[1]];
  const length = Math.hypot(across, down) || 1;
  const [nx, ny] = [-down / length, across / length];
  const count = Math.floor(length / SPACING) + 1;
  return Array.from({ length: count }, (_, i) => {
    const sway = 6 * (noise(i / 34, seed) - 0.5);
    const part = (i * SPACING) / length;
    return { x: from[0] + across * part + nx * sway, y: from[1] + down * part + ny * sway, nx, ny, w: Math.max(0.6, width(i / count) * (0.7 + 0.6 * noise(i / 22, seed + 5))) };
  });
}

/** The share of the full width at a place, for a line that runs out at both ends. */
export const thinEnds = (at: number, part: number): number => Math.sqrt(Math.min(1, Math.min(at, 1 - at) / part));
