import { apiFetch } from "@/api/client";
import type { components } from "@/api/schema";

export type FrenzyDiscordStatus = components["schemas"]["FrenzyDiscordStatus"];
export type FrenzyDiscordAction = "setup" | "sync" | "teardown";

const discordPath = (eventId: number): string => `/frenzy/events/${eventId}/discord`;

/** A frenzy event's Discord channels. discord-server does the work and reports back. */
export const frenzyDiscordApi = {
  status: (eventId: number) => apiFetch<FrenzyDiscordStatus>(discordPath(eventId)),
  queue: (eventId: number, action: FrenzyDiscordAction) =>
    apiFetch<{ queued: string }>(`${discordPath(eventId)}/${action}`, { method: "POST" }),
};
