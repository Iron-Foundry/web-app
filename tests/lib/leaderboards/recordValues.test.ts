import { expect, test } from "bun:test";
import { formatTime } from "@/lib/leaderboards/recordValues";

test.each([
  [9.6, "0:09.60"],
  [59.999, "1:00.00"],
  [1019.4, "16:59.40"],
  [3661.25, "1:01:01.25"],
])("%p seconds is %s", (seconds, text) => {
  expect(formatTime(seconds)).toBe(text);
});
