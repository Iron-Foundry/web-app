import { manualPickCount, snakeSlot } from "@/lib/frenzyDraft";
import type { DraftMember, DraftView } from "@/types/frenzyDraft";

export interface UpcomingPick {
  pick: number;
  captain: string;
}

export interface MadePick {
  pick: number;
  captain: string;
  member: DraftMember;
}

/** The captain who makes a pick, by the snake order of the drawn teams. */
export function captainAt(view: DraftView, pick: number): string {
  const team = view.teams[snakeSlot(pick, view.teams.length)];
  return team?.captain.rsn ?? "";
}

/** The manual picks after the current one, at most `count`, each with its captain. */
export function upNext(view: DraftView, count: number): UpcomingPick[] {
  const last = Math.min(view.next_pick + count, manualPickCount(view));
  const picks: UpcomingPick[] = [];
  for (let pick = view.next_pick + 1; pick <= last; pick++) picks.push({ pick, captain: captainAt(view, pick) });
  return picks;
}

/** The newest pick a captain made, or null before the first. Hand-out picks do not count. */
export function lastDraftedPick(view: DraftView): MadePick | null {
  let latest: MadePick | null = null;
  for (const team of view.teams) {
    for (const member of team.members) {
      if (member.pick_kind !== "drafted" || member.pick_number === null) continue;
      if (latest === null || member.pick_number > latest.pick) {
        latest = { pick: member.pick_number, captain: team.captain.rsn, member };
      }
    }
  }
  return latest;
}

/** The captain pick that `next` adds to `prev`, or null when the change made no new captain pick. */
export function newDraftedPick(prev: DraftView | null | undefined, next: DraftView | null | undefined): MadePick | null {
  if (!prev || !next || prev.event_id !== next.event_id) return null;
  const made = lastDraftedPick(next);
  if (made === null) return null;
  const before = lastDraftedPick(prev);
  return before === null || made.pick > before.pick ? made : null;
}
