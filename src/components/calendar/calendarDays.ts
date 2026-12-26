/* The date sums of the calendar, in the reader's own time zone. */
import type { CalendarEvent } from "@/api/calendar";
import { timeLeft } from "@/lib/timeLeft";

const DAY = 86_400_000;

type Times = Pick<CalendarEvent, "starts_at" | "ends_at">;

export interface LedgePlace { event: CalendarEvent; from: number; long: number; lane: number; isShort: boolean }

export const startOfDay = (at: Date): Date => new Date(at.getFullYear(), at.getMonth(), at.getDate());
export const addDays = (day: Date, count: number): Date => new Date(day.getFullYear(), day.getMonth(), day.getDate() + count);
export const mondayOf = (day: Date): Date => addDays(startOfDay(day), -((day.getDay() + 6) % 7));
export const isSameDay = (a: Date, b: Date): boolean => startOfDay(a).getTime() === startOfDay(b).getTime();

/** Whole days between two dates. Rounding takes out the hour a clock change adds or removes. */
export const daysBetween = (from: Date, to: Date): number => Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY);

/** Days from `first` to a moment, with the hour as a part of the day. */
export const daysIn = (first: Date, at: Date): number => daysBetween(first, at) + (at.getTime() - startOfDay(at).getTime()) / DAY;

export const hasStarted = ({ starts_at }: Times, now: Date): boolean => new Date(starts_at) <= now;
export const isOver = ({ ends_at }: Times, now: Date): boolean => ends_at !== null && new Date(ends_at) <= now;
export const isRunning = (event: Times, now: Date): boolean => hasStarted(event, now) && !isOver(event, now);

/** The end of an event. One with no set end lasts until now, or has no length before it starts. */
const endOf = ({ starts_at, ends_at }: Times, now: Date): Date => (ends_at ? new Date(ends_at) : new Date(Math.max(Date.parse(starts_at), now.getTime())));

export const byStart = (a: Times, b: Times): number => Date.parse(a.starts_at) - Date.parse(b.starts_at) || Date.parse(b.ends_at ?? b.starts_at) - Date.parse(a.ends_at ?? a.starts_at);

/** The first lane with room from `from`. It marks the lane as full up to `to`. */
function takeLane(ends: number[], from: number, to: number): number {
  const free = ends.findIndex((end) => end <= from);
  const lane = free === -1 ? ends.length : free;
  ends[lane] = to;
  return lane;
}

/** The place of each event on a line of `count` days. A short event takes `room` days on its lane, so its text fits. */
export function placesOf(events: CalendarEvent[], { first, count, room, now }: { first: Date; count: number; room: number; now: Date }): LedgePlace[] {
  const ends: number[] = [];
  return [...events].sort(byStart).flatMap((event) => {
    const start = daysIn(first, new Date(event.starts_at));
    const end = daysIn(first, endOf(event, now));
    if (end < 0 || start > count) return [];
    const from = Math.max(0, start);
    const long = Math.min(end, count) - from;
    return [{ event, from, long, isShort: long < room, lane: takeLane(ends, from, from + Math.max(long, room) + 0.2) }];
  });
}

const text = (at: string | Date, options: Intl.DateTimeFormatOptions): string => new Intl.DateTimeFormat("en-GB", options).format(new Date(at));

export const clockText = (at: string): string => text(at, { hour: "2-digit", minute: "2-digit" });
export const shortDayText = (at: string | Date): string => text(at, { weekday: "short", day: "numeric", month: "short" });
export const monthText = (at: Date): string => text(at, { month: "long" });
export const shortMonthText = (at: Date): string => text(at, { month: "short" });
export const weekdayText = (at: string | Date): string => text(at, { weekday: "short" });
export const zoneText = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone.replaceAll("_", " ");

/** The dates of an event: one day with its hours, or its first and last moment. */
export function whenText({ starts_at, ends_at }: Times): string {
  const start = `${shortDayText(starts_at)}, ${clockText(starts_at)}`;
  if (!ends_at) return start;
  const isOneDay = isSameDay(new Date(starts_at), new Date(Date.parse(ends_at) - 1));
  return isOneDay ? `${start} - ${clockText(ends_at)}` : `${start} - ${shortDayText(ends_at)}, ${clockText(ends_at)}`;
}

/** "Starts in 1d 2h", "Ends in 3h 20m", "On now" or "Ended". */
export function stateText(event: Times, now: Date): string {
  if (!hasStarted(event, now)) return `Starts in ${timeLeft(event.starts_at, now.getTime())}`;
  if (isOver(event, now)) return "Ended";
  return event.ends_at ? `Ends in ${timeLeft(event.ends_at, now.getTime())}` : "On now";
}
