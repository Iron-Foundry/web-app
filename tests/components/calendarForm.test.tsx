import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { CalendarEvent } from "@/api/calendar";
import { draftOf, newDraft, type EventDraft } from "@/components/calendar/eventDraft";
import { EventForm } from "@/components/calendar/EventForm";
import { StaffActions } from "@/components/calendar/StaffActions";

const NOW = new Date("2030-01-01T00:00:00Z");
const EVENT: CalendarEvent = {
  kind: "discord", id: "7", title: "Raid night", text: null, starts_at: "2030-01-07T16:00:00Z", ends_at: "2030-01-07T18:00:00Z", where: "Raids", channel_id: "50",
  metrics: [], interested_names: [], teams: [], banner_url: "https://cdn.discordapp.com/cover.png",
};

const calls = spyOn(globalThis, "fetch");
afterEach(() => { cleanup(); calls.mockReset(); });

/** Answers by the end of the address. All other requests get an empty list. */
function answer(answers: Record<string, () => Response>): void {
  calls.mockImplementation((async (url: string) => (Object.entries(answers).find(([end]) => String(url).endsWith(end))?.[1] ?? (() => Response.json([])))()) as unknown as typeof fetch);
}

const sent = (): string[] => calls.mock.calls.filter(([, request]) => request?.method).map(([url, request]) => `${request!.method} ${String(url).split("/calendar/")[1]}`);
const wrap = (node: React.ReactNode): void => void render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{node}</QueryClientProvider>);

function showForm(draft: EventDraft): ReturnType<typeof mock> {
  const setDraft = mock();
  wrap(<EventForm draft={draft} setDraft={setDraft} host="Salt" canUpload isWide />);
  return setDraft;
}

const written: EventDraft = { ...newDraft(new Date()), name: "Raid night", isVoice: false, location: "Chambers of Xeric" };

test("a dropped banner goes after the edit", async () => {
  answer({ "/discord-events/7": () => new Response(null, { status: 204 }), "/banners/discord/7": () => new Response(null, { status: 204 }) });
  const setDraft = showForm({ ...draftOf(EVENT), imageUrl: null });
  fireEvent.click(screen.getByRole("button", { name: "Save event" }));
  await waitFor(() => expect(setDraft).toHaveBeenCalledWith(null));
  expect(sent()).toEqual(["PUT discord-events/7", "DELETE banners/discord/7"]);
});

test("a refused banner still closes the form", async () => {
  answer({ "/discord-events": () => Response.json({ id: "9" }, { status: 201 }), "/banners/discord/9": () => Response.json({ detail: "Too large" }, { status: 413 }) });
  const setDraft = showForm({ ...written, image: new File(["png"], "a.png", { type: "image/png" }), imageUrl: "blob:a" });
  fireEvent.click(screen.getByRole("button", { name: "Create event" }));
  await waitFor(() => expect(setDraft).toHaveBeenCalledWith(null));
  expect(sent()).toEqual(["POST discord-events", "PUT banners/discord/9"]);
});

test("a refused save keeps the draft", async () => {
  answer({ "/discord-events": () => Response.json({ detail: "The bot is offline." }, { status: 503 }) });
  const setDraft = showForm(written);
  fireEvent.click(screen.getByRole("button", { name: "Create event" }));
  await waitFor(() => expect(sent()).toEqual(["POST discord-events"]));
  await waitFor(() => expect(screen.getByRole("button", { name: "Create event" })).toHaveProperty("disabled", false));
  expect(setDraft).not.toHaveBeenCalled();
});

test("a cancel asks first", async () => {
  answer({ "/discord-events/7": () => new Response(null, { status: 204 }) });
  wrap(<StaffActions event={EVENT} now={NOW} canEdit canCancel edit={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: "Cancel event" }));
  expect(sent()).toEqual([]);
  fireEvent.click(screen.getByRole("button", { name: "Cancel event" }));
  await waitFor(() => expect(sent()).toEqual(["DELETE discord-events/7"]));
});

test.each<[string, Partial<CalendarEvent>, boolean, boolean, string[]]>([
  ["an editor", {}, true, false, ["Edit event"]],
  ["a member", {}, false, false, []],
  ["a finished event", { starts_at: "2029-01-01T00:00:00Z", ends_at: "2029-01-02T00:00:00Z" }, true, true, []],
  ["a competition", { kind: "competition" }, true, true, []],
])("the staff buttons fit %s", (_, change, canEdit, canCancel, names) => {
  wrap(<StaffActions event={{ ...EVENT, ...change }} now={NOW} canEdit={canEdit} canCancel={canCancel} edit={() => {}} />);
  expect(screen.queryAllByRole("button").map((button) => button.textContent)).toEqual(names);
});
