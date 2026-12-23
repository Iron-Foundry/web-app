import { expect, test } from "bun:test";
import { stepsLayout } from "@/components/leaderboards/stage/stepsLayout";

test.each([[7, true], [7, false], [2, false]])("%p steps fit the reach, phone %p", (count, isPhone) => {
  const { places, reach } = stepsLayout(count, isPhone);
  const left = Math.min(...places.map(({ x, wide }) => x - wide));
  const right = Math.max(...places.map(({ x, wide }) => x + wide));
  expect(left).toBeCloseTo(-right);
  expect(right).toBeLessThan(reach);
});
