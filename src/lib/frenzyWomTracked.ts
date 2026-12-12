import { groupMembers } from "@/lib/frenzyEntryNames";
import { SKILLS } from "@/lib/osrs";

function key(name: string): string {
  return name.trim().toLowerCase();
}

/**
 * The lowercased names of the entries Wise Old Man tracks: each skill, boss and WOM activity.
 * Matches api-backend `_wom_metrics.metric_for`, which maps the same boss and activity lists.
 */
export function womTrackedNames(bossNames: string[], activityNames: string[]): Set<string> {
  return new Set(["overall", ...SKILLS.map((s) => s.label), ...bossNames, ...activityNames].map(key));
}

/** True when Wise Old Man tracks the entry, each boss of a group included, so it counts from the linked competition. */
export function isWomTracked(name: string, tracked: ReadonlySet<string>): boolean {
  const members = groupMembers(name);
  return members.length > 0 && members.every((m) => tracked.has(key(m)));
}
