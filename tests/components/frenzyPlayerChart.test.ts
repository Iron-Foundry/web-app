import { expect, test } from "bun:test";
import { playerChartHeight } from "@/components/frenzy/FrenzyPlayerChart";

test.each([
  [1, 220],
  [8, 220],
  [9, 222],
  [50, 1124],
])("playerChartHeight gives %i players %ipx", (players, height) => {
  expect(playerChartHeight(players)).toBe(height);
});
