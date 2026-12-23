import type { BoardEntry } from "./boards";
import { formatNumber, formatTime } from "./recordValues";

export interface Fact {
  value: string;
  label: string;
}

/** How the values of a board read, and what its headline facts are. */
export interface BoardKind {
  format: (value: number) => string;
  /** Lower is better, and equal values share a place. */
  isTime: boolean;
  facts: (entries: BoardEntry[]) => Fact[];
}

const total = (entries: BoardEntry[]): number => entries.reduce((sum, { value }) => sum + value, 0);

export const KILLS: BoardKind = {
  format: formatNumber,
  isTime: false,
  facts: (entries) => {
    const [first, second] = entries;
    if (!first) return [];
    const facts = [{ value: formatNumber(total(entries)), label: "clan kills" }, { value: formatNumber(entries.length), label: "players" }];
    return second ? [...facts, { value: formatNumber(first.value - second.value), label: `kills ahead: ${first.name}` }] : facts;
  },
};

export const CLUES: BoardKind = {
  format: formatNumber,
  isTime: false,
  facts: (entries) => {
    const [first, second] = entries;
    if (!first) return [];
    const facts = [{ value: formatNumber(total(entries)), label: "clan clues" }, { value: formatNumber(entries.length), label: "players" }];
    return second ? [...facts, { value: formatNumber(first.value - second.value), label: "ahead of second" }] : facts;
  },
};

export const TIMES: BoardKind = {
  format: formatTime,
  isTime: true,
  facts: (entries) => {
    const [first, second] = entries;
    if (!first) return [];
    const facts = [{ value: formatTime(first.value), label: "clan record" }, { value: formatNumber(entries.length), label: first.members ? "teams" : "players" }];
    return second ? [...facts, { value: formatTime(second.value - first.value), label: "ahead of second" }] : facts;
  },
};

/** How long the bar of an entry is beside the best one, from 0 to 1. */
export function barShare({ isTime }: BoardKind, value: number, best: number): number {
  const [part, whole] = isTime ? [best, value] : [value, best];
  return whole > 0 ? part / whole : 0;
}
