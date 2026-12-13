import { expect, test } from "bun:test";
import { playerPointRows } from "@/lib/frenzyCharts";
import type { FrenzyHistoryPoint } from "@/types/frenzy";

function point(timestamp: string, total: number, rsn: string): FrenzyHistoryPoint {
  return { timestamp, total_points: total, player_rsn: rsn, submission_type: "item", payload: {} };
}

const SERIES = [
  point("2026-12-10T10:00:00Z", 100, "Cyanne"),
  point("2026-12-10T12:00:00Z", 150, "Spurk"),
  point("2026-12-11T09:00:00Z", 400, "Cyanne"),
];

test("playerPointRows gives each player a running total", () => {
  const { players, rows } = playerPointRows(SERIES);
  expect(players).toEqual(["Cyanne", "Spurk"]);
  expect(rows.map(({ Cyanne, Spurk }) => [Cyanne, Spurk])).toEqual([
    [100, 0],
    [100, 50],
    [350, 50],
  ]);
});
