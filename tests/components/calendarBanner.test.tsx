import { afterEach, expect, spyOn, test } from "bun:test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { CalendarEvent } from "@/api/calendar";
import { BannerControls } from "@/components/calendar/BannerControls";

const EVENT: CalendarEvent = {
  kind: "competition", id: "7", title: "Sotw - Hunter", starts_at: "2030-01-07T16:00:00Z", ends_at: "2030-01-14T16:00:00Z", metrics: ["hunter"], interested_names: [], teams: [], banner_url: null,
};

const calls = spyOn(globalThis, "fetch");
afterEach(() => { cleanup(); calls.mockReset(); });

const show = (event: CalendarEvent): void => void render(<QueryClientProvider client={new QueryClient()}><BannerControls event={event} /></QueryClientProvider>);
const choose = (file: File): void => void fireEvent.change(screen.getByLabelText("Banner image"), { target: { files: [file] } });

test("a banner goes to its own event", async () => {
  calls.mockImplementation((async () => new Response(null, { status: 204 })) as unknown as typeof fetch);
  show(EVENT);
  choose(new File(["png"], "banner.png", { type: "image/png" }));
  await waitFor(() => expect(calls).toHaveBeenCalled());
  const [url, request] = calls.mock.calls[0]!;
  expect([String(url).endsWith("/calendar/banners/competition/7"), request?.method]).toEqual([true, "PUT"]);
});

test("a wrong file type is not sent", () => {
  show(EVENT);
  choose(new File(["text"], "notes.txt", { type: "text/plain" }));
  expect(calls).not.toHaveBeenCalled();
});

test("only an event with a banner offers removal", () => {
  show(EVENT);
  expect(screen.queryByRole("button", { name: "Remove banner" })).toBeNull();
  cleanup();
  show({ ...EVENT, banner_url: "/assets/file/banner.png" });
  expect(screen.getByRole("button", { name: "Remove banner" })).toBeTruthy();
});
