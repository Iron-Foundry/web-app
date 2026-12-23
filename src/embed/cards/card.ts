/** One of the first players of a competition or a board, and what they hold. */
export interface Place {
  name: string;
  value: string;
}

export interface Fact {
  value: string;
  label: string;
}

/** The text beside the art of a card. */
export interface StageText {
  kicker: string;
  title: string;
  line?: string;
  facts?: Fact[];
  /** Shown in place of the facts, first place on top. */
  places?: Place[];
}

/** All that a link card shows: its baked loop, and its text or the clan rules. Two equal cards are one image. */
export interface Card {
  loop: string;
  text: StageText | "rules";
}

export function shortNumber(value: number): string {
  if (value >= 1e9) return `${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
  return value.toLocaleString("en-US");
}

/** The facts whose value is known. */
export function knownFacts(facts: [number | null | undefined, string][]): Fact[] {
  return facts.flatMap(([value, label]) => (value === null || value === undefined ? [] : [{ value: shortNumber(value), label }]));
}

export function monthYear(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
}

export function dayMonth(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

/** Game names hold no-break spaces, and the card font has none. */
export function plainName(name: string): string {
  return name.replaceAll("\u00a0", " ");
}
