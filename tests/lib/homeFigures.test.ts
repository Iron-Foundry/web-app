import { expect, test } from "bun:test";
import { bendOf, formatGp, gpCounter } from "@/lib/homeFigures";

test.each([
  [999, "999"],
  [999_499, "999K"],
  [999_500, "1.0M"],
  [999_949_999, "999.9M"],
  [999_950_000, "1.0B"],
  [60_600_000_000, "60.6B"],
])("%p gp is %s", (value, text) => {
  expect(formatGp(value)).toBe(text);
  expect(gpCounter(value)(value)).toBe(text);
});

test("a count keeps its target's unit", () => {
  expect(gpCounter(60_600_000_000)(500_000_000)).toBe("0.5B");
});

test("the bend starts and ends flat", () => {
  expect([0, 3, 6].map((i) => bendOf(i, 7))).toEqual([0, 1, 0]);
  expect(bendOf(0, 1)).toBe(0);
});
