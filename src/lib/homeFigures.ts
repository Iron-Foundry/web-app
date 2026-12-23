/* The least amount that rounds to 1.0 of the unit. */
const LEAST_B = 999_950_000;
const LEAST_M = 999_500;

/** A large amount in B, M or K, with one decimal from a million up. */
export function formatGp(value: number): string {
  if (value >= LEAST_B) return `${(value / 1e9).toFixed(1)}B`;
  if (value >= LEAST_M) return `${(value / 1e6).toFixed(1)}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}K`;
  return Math.round(value).toLocaleString("en-US");
}

/** A whole number with separators. */
export function formatCount(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

/** Counts up to `target` in the unit of the target, so the unit does not change on the way. */
export function gpCounter(target: number): (value: number) => string {
  const [size, unit] = target >= LEAST_B ? [1e9, "B"] : target >= LEAST_M ? [1e6, "M"] : [0, ""];
  return size ? (value) => `${(value / size).toFixed(1)}${unit}` : formatGp;
}

/** The place of row `index` on one slow bend: 0 at both ends of the list and 1 in its middle. */
export function bendOf(index: number, count: number): number {
  return count < 2 ? 0 : (1 - Math.cos((2 * Math.PI * index) / (count - 1))) / 2;
}
