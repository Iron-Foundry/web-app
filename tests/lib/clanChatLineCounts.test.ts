import { expect, test } from "bun:test";
import { chartRows, kindTotals } from "@/lib/clanChatLineCounts";
import type { MetricRecord } from "@/types/services";

const NEWEST: MetricRecord = {
  recorded_at: "2026-12-22T10:05:00Z",
  metrics: { chat: 4, pk: 1, league_relic: 2, total_lines: 7 },
  is_compact: false,
};
const OLDEST: MetricRecord = {
  recorded_at: "2026-12-22T10:00:00Z",
  metrics: { loot: 5, chat: 3, total_lines: 8 },
  is_compact: false,
};

test("kind totals leave out the line total", () => {
  expect(kindTotals([NEWEST, OLDEST])).toEqual([["chat", 7], ["loot", 5], ["league_relic", 2], ["pk", 1]]);
});

test("chart rows sum uncharted kinds as other", () => {
  const rows = chartRows([NEWEST, OLDEST]);
  expect(rows.map((r) => [r.t, r.chat, r.loot, r.other])).toEqual([
    ["2026-12-22T10:00:00Z", 3, 5, 0],
    ["2026-12-22T10:05:00Z", 4, 0, 3],
  ]);
});
