import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { Submissions } from "@/components/control-panel/frenzy/Submissions";
import { LongList } from "@/components/control-panel/LongList";
import type { FrenzySubmission } from "@/types/frenzySubmission";

import { giveBoxesHeight } from "../boxHeight";

let removeHeight = (): void => {};
beforeEach(() => { removeHeight = giveBoxesHeight(4000); });
afterEach(() => { cleanup(); removeHeight(); });

const submission = (id: number): FrenzySubmission => ({ id, event_id: 2, team_id: 5, discord_user_id: id, player_rsn: `Player ${id}`, source: "web", submission_type: "item", payload: { tier: "Hard", source_name: "Araxxor", item_name: "Araxyte fang", quantity: 1 }, proof_urls: [], status: "pending", auto_approved: false, reviewed_by: null, reviewed_at: null, review_notes: null, submitted_at: "2026-12-30T10:00:00Z", created_at: "2026-12-30T10:00:00Z" });

test("the last submission loads the next ones", async () => {
  const calls = spyOn(globalThis, "fetch").mockImplementation((async (input: RequestInfo | URL) => {
    const offset = Number(new URL(String(input), "http://localhost").searchParams.get("offset"));
    const submissions = Array.from({ length: offset ? 10 : 50 }, (_, i) => submission(offset + i + 1));
    return Response.json({ total: 60, status_counts: { pending: 60, approved: 0, rejected: 0 }, limit: 50, offset, submissions });
  }) as unknown as typeof fetch);
  render(<QueryClientProvider client={new QueryClient()}><Submissions eventId={2} teams={[{ id: 5, name: "Team Zuk", slug: "zuk" }]} items={[]} /></QueryClientProvider>);
  expect(await screen.findByText("Player 60")).toBeTruthy();
  const offsets = calls.mock.calls.map(([input]) => new URL(String(input), "http://localhost").searchParams.get("offset")).filter(Boolean);
  expect(offsets).toEqual(["0", "50"]);
  calls.mockRestore();
});

test("more lines keep the list's place", async () => {
  const lines = (count: number): { key: string; body: string }[] => Array.from({ length: count }, (_, i) => ({ key: String(i), body: `Line ${i}` }));
  const { container, rerender } = render(<LongList size={40} listKey="pending" lines={lines(200)} />);
  const box = container.querySelector(".vl-box")!;
  box.scrollTop = 900;
  rerender(<LongList size={40} listKey="pending" lines={lines(250)} />);
  expect(box.scrollTop).toBe(900);
  rerender(<LongList size={40} listKey="approved" lines={lines(250)} />);
  await waitFor(() => expect(box.scrollTop).toBe(0));
});
