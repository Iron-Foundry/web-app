import type { CalendarEvent, DiscordEventBody } from "@/api/calendar";
import { localInputToIso, toLocalInput } from "@/lib/localDateTime";
import { addDays, startOfDay } from "./calendarDays";

/** A Discord event while staff write it. The times are values of a datetime-local box. */
export interface EventDraft {
  /** The event as Discord holds it, or null for a new one. */
  event: CalendarEvent | null;
  name: string;
  text: string;
  starts: string;
  ends: string;
  isVoice: boolean;
  channelId: string;
  channelName: string;
  location: string;
  /** A new banner, sent with the save. */
  image: File | null;
  imageUrl: string | null;
}

const EVENING = 20;
const HOURS = 2;

/** An empty draft for tomorrow evening. */
export function newDraft(now: Date): EventDraft {
  const start = addDays(startOfDay(now), 1);
  start.setHours(EVENING);
  const end = new Date(start);
  end.setHours(EVENING + HOURS);
  return {
    event: null, name: "", text: "", starts: toLocalInput(start.toISOString()), ends: toLocalInput(end.toISOString()),
    isVoice: true, channelId: "", channelName: "", location: "", image: null, imageUrl: null,
  };
}

export function draftOf(event: CalendarEvent): EventDraft {
  const isVoice = Boolean(event.channel_id);
  return {
    event, name: event.title, text: event.text ?? "", starts: toLocalInput(event.starts_at), ends: toLocalInput(event.ends_at ?? null),
    isVoice, channelId: event.channel_id ?? "", channelName: isVoice ? event.where ?? "" : "", location: isVoice ? "" : event.where ?? "",
    image: null, imageUrl: event.banner_url ?? null,
  };
}

/** A new start moves the end with it, so the event keeps its length. */
export function withStart(draft: EventDraft, starts: string): EventDraft {
  const end = Date.parse(starts) + Date.parse(draft.ends) - Date.parse(draft.starts);
  return { ...draft, starts, ends: Number.isNaN(end) ? draft.ends : toLocalInput(new Date(end).toISOString()) };
}

/** The box holds no seconds, so an unchanged time keeps the exact instant of Discord. */
const instantOf = (box: string, known: string | null | undefined): string | null => (known && toLocalInput(known) === box ? known : localInputToIso(box));

const startOf = ({ event, starts }: EventDraft): string | null => instantOf(starts, event?.starts_at);
const endOf = ({ event, ends }: EventDraft): string | null => instantOf(ends, event?.ends_at);

/** What stops the draft from a save, or null. */
export function problemOf(draft: EventDraft, now: Date): string | null {
  const [start, end] = [startOf(draft), endOf(draft)];
  if (!draft.name.trim()) return "Give the event a name.";
  if (!start || !end) return "Set the start and the end.";
  if (start !== draft.event?.starts_at && Date.parse(start) <= now.getTime()) return "The event must start in the future.";
  if (Date.parse(end) <= Date.parse(start)) return "The event must end after it starts.";
  if (draft.isVoice) return draft.channelId ? null : "Choose a voice channel.";
  return draft.location.trim() ? null : "Write a location.";
}

/** The body of the save, for a draft without a problem. */
export function bodyOf(draft: EventDraft): DiscordEventBody {
  return {
    name: draft.name.trim(), description: draft.text, starts_at: startOf(draft)!, ends_at: endOf(draft)!,
    channel_id: draft.isVoice ? draft.channelId : null, location: draft.isVoice ? null : draft.location.trim(),
  };
}

/** The draft as readers will see it. */
export function previewOf(draft: EventDraft, host: string | null, now: Date): CalendarEvent {
  const known: CalendarEvent = draft.event ?? { kind: "discord", id: "", title: "", starts_at: "", ends_at: null, host, interested: 0, metrics: [], interested_names: [], teams: [] };
  return {
    ...known, title: draft.name.trim() || "New event", text: draft.text || null, starts_at: startOf(draft) ?? now.toISOString(), ends_at: endOf(draft),
    where: (draft.isVoice ? draft.channelName : draft.location) || null, banner_url: draft.imageUrl,
  };
}
