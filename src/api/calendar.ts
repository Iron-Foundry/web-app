import type { components } from "@/api/schema";
import { API_URL, getAuthHeaders } from "@/context/AuthContext";
import { ApiRequestError, apiFetch } from "./client";

export type CalendarEvent = components["schemas"]["CalendarEvent"];
export type CalendarEvents = components["schemas"]["CalendarEvents"];
export type EventKind = CalendarEvent["kind"];
export type DiscordEventBody = components["schemas"]["DiscordEventBody"];
export type VoiceChannel = components["schemas"]["VoiceChannel"];

const discordEventPath = (id: string): string => `/calendar/discord-events/${encodeURIComponent(id)}`;

const bannerPath = ({ kind, id }: CalendarEvent): string => `/calendar/banners/${kind}/${encodeURIComponent(id)}`;

/** The upload sends a form, so the browser sets the content type and `apiFetch` does not fit. */
async function setBanner(event: CalendarEvent, file: File): Promise<void> {
  const form = new FormData();
  form.append("file", file);
  const response = await fetch(`${API_URL}${bannerPath(event)}`, { method: "PUT", headers: getAuthHeaders(), body: form });
  if (response.ok) return;
  const body = (await response.json().catch(() => null)) as { detail?: unknown } | null;
  throw new ApiRequestError(response.status, "UNKNOWN", typeof body?.detail === "string" ? body.detail : response.statusText, body);
}

export const calendarApi = {
  events: () => apiFetch<CalendarEvents>("/calendar/events"),
  voiceChannels: () => apiFetch<VoiceChannel[]>("/calendar/voice-channels"),
  createDiscordEvent: (body: DiscordEventBody) => apiFetch<{ id: string }>("/calendar/discord-events", { method: "POST", body: JSON.stringify(body) }),
  editDiscordEvent: (id: string, body: DiscordEventBody) => apiFetch<void>(discordEventPath(id), { method: "PUT", body: JSON.stringify(body) }),
  cancelDiscordEvent: (id: string) => apiFetch<void>(discordEventPath(id), { method: "DELETE" }),
  setBanner,
  removeBanner: (event: CalendarEvent) => apiFetch<void>(bannerPath(event), { method: "DELETE" }),
};
