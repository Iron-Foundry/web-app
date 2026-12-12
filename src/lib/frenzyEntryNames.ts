import type { FrenzyTierEntry } from "@/types/frenzyTemplate";

/** Joins the bosses of a grouped milestone, such as `Callisto / Artio`. Matches api-backend `GROUP_SEPARATOR`. */
export const GROUP_SEPARATOR = " / ";

/** The most bosses one milestone groups. Matches api-backend `GROUP_MAX`. */
export const GROUP_MAX = 3;

function key(name: string): string {
  return name.trim().toLowerCase();
}

/** The names an entry counts: each boss of a group, or the one name. */
export function groupMembers(name: string): string[] {
  return name.split(GROUP_SEPARATOR).map((part) => part.trim()).filter(Boolean);
}

/** The name of a group of bosses, or the one boss. */
export function groupName(members: string[]): string {
  return members.filter(Boolean).join(GROUP_SEPARATOR);
}

/** The names of all activities and milestones on a card, lowercased, except the names of `own` (the row being edited). */
export function takenNames(
  activities: FrenzyTierEntry[],
  milestones: Record<string, FrenzyTierEntry[]>,
  own: string,
): Set<string> {
  const all = [...activities, ...Object.values(milestones).flat()].flatMap((e) => groupMembers(e.name)).map(key);
  const taken = new Set(all);
  for (const part of groupMembers(own)) taken.delete(key(part));
  return taken;
}

/** True when `name` is not already on the card. */
export function isFreeName(name: string, taken: ReadonlySet<string>): boolean {
  return !taken.has(key(name));
}
