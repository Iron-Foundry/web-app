import { afterEach, expect, spyOn, test } from "bun:test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { RankingPage } from "@/components/control-panel/ranking/RankingPage";

const STATS = { total: 5, rank_distribution: { "No Rank": 2, "Rank 1": 0, "Rank 8": 3 }, clan_rank_distribution: {}, rank_overlap: {}, avg_boss_pct: 60, avg_skill_pct: 40 };
const BODIES: [string, object][] = [
  ["/config/ranking", { version: 2, bosses: [], skills: [], prestige: [], rank_thresholds: { rank_1: 2000, rank_8: 90000 } }],
  ["/ranking/stats", STATS],
  ["/ranking/results", { players: [], total: 0 }],
  ["/ranking/status", { last_run_at: null, player_count: 5, last_error: null, service_active: true, is_running: false }],
];
const calls = spyOn(globalThis, "fetch");
afterEach(() => { cleanup(); calls.mockRestore(); });

/* The results route sends no counts, so the filters read them from the stats route. */
test("the ladder shows the clan's counts", async () => {
  calls.mockImplementation((async (input: RequestInfo | URL) => Response.json(BODIES.find(([path]) => String(input).includes(path))?.[1] ?? {})) as typeof fetch);
  render(<QueryClientProvider client={new QueryClient()}><RankingPage /></QueryClientProvider>);
  expect(await screen.findByRole("button", { name: /^Rank 8.*3 players$/ })).toBeTruthy();
  expect(screen.getByRole("button", { name: /^Rank 1.*0 players$/ })).toBeTruthy();
  expect(screen.getByRole("button", { name: /^No Rank.*2 players$/ })).toBeTruthy();
});
