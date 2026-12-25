import type { Entry } from "@/components/members/Listing";

export type BriefEntry = Entry & {
  /** One short fact for the line in the list. */
  brief: string;
  /** What the first column sorts on, where that is not the title. */
  sortName?: string;
};

export type Groups = { value: string; label: string }[];
export interface Sort { by: number; isUp: boolean }

/** The entries in the order of one column: the name, the short fact or the state. Without a sort they keep their order. */
export function sortEntries(entries: BriefEntry[], groups: Groups, sort: Sort | null): BriefEntry[] {
  if (!sort) return entries;
  const valueOf = ({ sortName, title, brief, group }: BriefEntry): string => [sortName ?? title, brief, String(groups.findIndex(({ value }) => value === group))][sort.by]!;
  return entries.toSorted((a, b) => valueOf(a).localeCompare(valueOf(b), undefined, { numeric: true }) * (sort.isUp ? 1 : -1));
}
