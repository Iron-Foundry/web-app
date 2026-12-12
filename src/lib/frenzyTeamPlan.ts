import { orderedTiers } from "@/lib/frenzyCard";
import type { FrenzyTierData } from "@/types/frenzyTemplate";
import type { PlanSource, PriorityEntry, SourceFlag } from "@/types/frenzyTeamPlan";

/** One entry the captain can add: a whole card source, or one item on it. */
export interface PlanChoice extends PriorityEntry {
  icon: string | null;
}

/** The identity of a priority entry, the same for an entry and the choice it came from. */
export function entryKey(entry: PriorityEntry): string {
  return `${entry.tier}\u0000${entry.source_name}\u0000${entry.item_name ?? ""}`;
}

/** The identity of a card source. */
export function sourceKey(source: PlanSource): string {
  return `${source.tier}\u0000${source.source_name}`;
}

/** The name an entry shows: the item, or `All of <source>` for a whole source. */
export function entryLabel(entry: PriorityEntry): string {
  return entry.item_name ?? `All of ${entry.source_name}`;
}

/** Every source of the card and every item on it, in board order. */
export function planChoices(tiers: Record<string, FrenzyTierData>): PlanChoice[] {
  return orderedTiers(tiers).flatMap(([tier, data]) =>
    data.sources.flatMap((source) => [
      { tier, source_name: source.name, item_name: null, icon: source.icon_url || null },
      ...source.items.map((item) => ({ tier, source_name: source.name, item_name: item.name, icon: item.icon_url })),
    ]),
  );
}

/** The choices whose label or source holds the query and that the list does not hold yet. */
export function searchChoices(choices: PlanChoice[], query: string, taken: PriorityEntry[], limit = 8): PlanChoice[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const held = new Set(taken.map(entryKey));
  return choices
    .filter((c) => !held.has(entryKey(c)))
    .filter((c) => entryLabel(c).toLowerCase().includes(q) || c.source_name.toLowerCase().includes(q))
    .slice(0, limit);
}

/** The list with the entry at `index` moved by `delta`; the same order when it would leave the list. */
export function moveEntry(list: PriorityEntry[], index: number, delta: number): PriorityEntry[] {
  const target = index + delta;
  const moving = list[index];
  const swapped = list[target];
  if (moving === undefined || swapped === undefined) return [...list];
  return list.map((entry, i) => (i === index ? swapped : i === target ? moving : entry));
}

/** The list without the entry at `index`. */
export function removeEntry(list: PriorityEntry[], index: number): PriorityEntry[] {
  return list.filter((_, i) => i !== index);
}

/** A priority entry from a choice, without the image. */
export function choiceEntry(choice: PlanChoice): PriorityEntry {
  return { tier: choice.tier, source_name: choice.source_name, item_name: choice.item_name };
}

/** The flags of each source, in flag order, keyed by `sourceKey`. */
export function flagsBySource(flags: SourceFlag[]): Map<string, SourceFlag[]> {
  const grouped = new Map<string, SourceFlag[]>();
  for (const flag of flags) grouped.set(sourceKey(flag), [...(grouped.get(sourceKey(flag)) ?? []), flag]);
  return grouped;
}

/** The names of the members who flagged a source, the viewer marked `(you)`. */
export function flagNames(flags: SourceFlag[]): string {
  return flags.map((f) => (f.is_mine ? `${f.rsn} (you)` : f.rsn)).join(", ");
}
