import type { FrenzyTierEntry } from "@/types/frenzyTemplate";

function key(name: string): string {
  return name.trim().toLowerCase();
}

/** The names of all activities and milestones on a card, lowercased, except `own` (the row being edited). */
export function takenNames(
  activities: FrenzyTierEntry[],
  milestones: Record<string, FrenzyTierEntry[]>,
  own: string,
): Set<string> {
  const all = [...activities, ...Object.values(milestones).flat()].map((e) => key(e.name)).filter(Boolean);
  const taken = new Set(all);
  if (own.trim()) taken.delete(key(own));
  return taken;
}

/** True when `name` is not already on the card. */
export function isFreeName(name: string, taken: ReadonlySet<string>): boolean {
  return !taken.has(key(name));
}
