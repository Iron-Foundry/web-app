/** The colours of the lava, from its outer edge to its hottest core, on the 2D stream and the 3D stages alike. */
export const LAVA = {
  base: "#1d0d0a",
  plates: ["#38190f", "#47200f", "#2b120c", "#562a17", "#3f1c13"],
  facet: "#7a4022",
  core: [
    [0.86, "#7d1a07"], [0.74, "#b9330a"], [0.6, "#e65a0d"],
    [0.43, "#ff8c17"], [0.25, "#ffbe35"], [0.1, "#ffe685"],
  ] as [number, string][],
  streaks: ["#fff3c0", "#ffd65a", "#ffb02e", "#d9480b"],
  embers: ["#ffb02e", "#ff7a14", "#ffe07a", "#c93a0a"],
};

/** A repeatable random number from 0 to 1. */
export function hash(n: number, seed: number): number {
  const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

/** Smooth repeatable noise from 0 to 1. */
export function noise(t: number, seed: number): number {
  const i = Math.floor(t);
  const f = t - i;
  return hash(i, seed) + (hash(i + 1, seed) - hash(i, seed)) * f * f * (3 - 2 * f);
}

/** One colour of a list, picked by a number from 0 to 1. */
export function pickColor(colors: string[], at: number): string {
  return colors[Math.floor(at * colors.length)] ?? colors[0]!;
}
