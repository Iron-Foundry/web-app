import { expect, test } from "bun:test";
import type { CalendarEvent } from "@/api/calendar";
import { bodyOf, draftOf, newDraft, problemOf, withStart, type EventDraft } from "@/components/calendar/eventDraft";

const NOW = new Date("2030-01-07T12:00:00Z");
const EVENT: CalendarEvent = {
  kind: "discord", id: "7", title: "Raid night", text: "Bring food", starts_at: "2030-01-07T10:00:42Z", ends_at: "2030-01-07T14:00:42Z",
  where: "Raids", channel_id: "50", metrics: [], interested_names: [], teams: [], banner_url: null,
};
const RUNNING = draftOf(EVENT);

test.each<[string, Partial<EventDraft>, string | null]>([
  ["a running event", {}, null],
  ["no name", { name: " " }, "Give the event a name."],
  ["no end", { ends: "" }, "Set the start and the end."],
  ["a start moved into the past", { starts: "2030-01-02T10:00" }, "The event must start in the future."],
  ["an end at the start", { starts: "2030-01-09T10:00", ends: "2030-01-09T10:00" }, "The event must end after it starts."],
  ["no channel", { channelId: "" }, "Choose a voice channel."],
  ["no location", { isVoice: false, location: " " }, "Write a location."],
])("the form answers %s", (_, change, problem) => {
  expect(problemOf({ ...RUNNING, ...change }, NOW)).toBe(problem);
});

test("an unchanged time keeps its seconds", () => {
  const body = bodyOf({ ...RUNNING, name: "Raid evening" });
  expect([body.name, body.starts_at, body.ends_at, body.channel_id, body.location]).toEqual(["Raid evening", EVENT.starts_at, EVENT.ends_at!, "50", null]);
});

test("a new start keeps the length", () => {
  const moved = withStart({ ...newDraft(NOW), starts: "2030-02-01T20:00", ends: "2030-02-01T23:30" }, "2030-02-03T22:00");
  expect(moved.ends).toBe("2030-02-04T01:30");
});
