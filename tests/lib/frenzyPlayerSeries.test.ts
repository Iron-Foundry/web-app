import { expect, test } from "bun:test";
import { playerPointRows, recomputeSeries } from "@/lib/frenzyCharts";
import type { FrenzyHistoryPoint } from "@/types/frenzy";

function point(timestamp: string, total: number, rsn: string, gains: Record<string, number>): FrenzyHistoryPoint {
  return { timestamp, total_points: total, player_rsn: rsn, player_gains: gains, submission_type: "item", payload: {} };
}

const SERIES = [
  point("2026-12-10T10:00:00Z", 100, "Cyanne", { Cyanne: 100 }),
  point("2026-12-10T12:00:00Z", 150, "Spurk", { Spurk: 50 }),
  point("2026-12-11T09:00:00Z", 400, "Cyanne", { Cyanne: 150, Spurk: 100 }),
];

test("playerPointRows adds each player's own gains", () => {
  const { players, rows } = playerPointRows(SERIES);
  expect(players).toEqual(["Cyanne", "Spurk"]);
  expect(rows.map(({ Cyanne, Spurk }) => [Cyanne, Spurk])).toEqual([
    [100, 0],
    [100, 50],
    [250, 150],
  ]);
});

test("one player's series keeps only their share", () => {
  const series = recomputeSeries(SERIES, "all", "Spurk");
  expect(series.map((p) => [p.total_points, p.player_gains])).toEqual([
    [50, { Spurk: 50 }],
    [150, { Spurk: 100 }],
  ]);
});
