import { describe, expect, test } from "bun:test";
import { localInputToIso, toLocalInput } from "@/lib/localDateTime";

describe("datetime-local box values", () => {
  test("a saved time reopens as typed", () => {
    expect(toLocalInput(localInputToIso("2026-12-10T18:30"))).toBe("2026-12-10T18:30");
  });

  test("the box shows the browser's hour, not UTC", () => {
    const iso = "2026-07-01T09:05:00.000Z";
    const hour = String(new Date(iso).getHours()).padStart(2, "0");
    expect(toLocalInput(iso).slice(11)).toBe(`${hour}:05`);
  });

  test.each([null, "", "not a date"])("an empty or bad value gives an empty box (%p)", (value) => {
    expect(toLocalInput(value)).toBe("");
  });

  test("an empty box saves as null", () => {
    expect(localInputToIso("")).toBeNull();
  });
});
