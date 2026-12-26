import { expect, test } from "bun:test";
import type { CalendarEvent } from "@/api/calendar";
import { placesOf, stateText } from "@/components/calendar/calendarDays";

const NOW = new Date(2030, 0, 10, 12);
const LINE = { first: new Date(2030, 0, 1), count: 30, room: 7, now: NOW };

const event = (id: string, starts: Date, ends: Date | null): CalendarEvent => ({
  kind: "discord", id, title: id, starts_at: starts.toISOString(), ends_at: ends?.toISOString() ?? null, metrics: [], interested_names: [], teams: [],
});

test("a short event keeps room on its lane", () => {
  const meet = event("meet", new Date(2030, 0, 5, 19), new Date(2030, 0, 5, 21));
  const next = event("next", new Date(2030, 0, 8), new Date(2030, 0, 20));
  const later = event("later", new Date(2030, 0, 13), new Date(2030, 0, 14));
  expect(placesOf([later, next, meet], LINE).map(({ event: { id }, lane, isShort }) => [id, lane, isShort])).toEqual([["meet", 0, true], ["next", 1, false], ["later", 0, true]]);
});

test("an event with no end lasts until now", () => {
  const [place] = placesOf([event("voice", new Date(2030, 0, 10), null)], LINE);
  expect(place!.long).toBeCloseTo(0.5);
});

test.each([
  [new Date(2030, 0, 11, 13), null, "Starts in 1d 1h"],
  [new Date(2030, 0, 10), new Date(2030, 0, 10, 14), "Ends in 2h 0m"],
  [new Date(2030, 0, 10), null, "On now"],
  [new Date(2030, 0, 9), NOW, "Ended"],
])("state of an event from %p to %p", (starts, ends, text) => {
  expect(stateText(event("state", starts, ends), NOW)).toBe(text);
});
