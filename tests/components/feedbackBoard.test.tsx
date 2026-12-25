import { afterEach, expect, spyOn, test } from "bun:test";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import type { FeedbackItem } from "@/components/feedback/feedbackTypes";
import { useBoard } from "@/components/feedback/useBoard";

const post = (id: number, type: FeedbackItem["type"], created_at: string): FeedbackItem => ({
  id, type, title: `Post ${id}`, description: "", extra: {}, status: "open", is_anonymous: false, author_name: "Ada", author_discord_id: null, is_own: false,
  heart_count: 0, is_hearted: false, reply_count: 0, last_reply_at: null, pinned_reply: null, attachments: [], created_at, updated_at: created_at,
});

const answers = spyOn(globalThis, "fetch");
afterEach(() => { cleanup(); answers.mockRestore(); });

test("a submitted post leads its own list", async () => {
  answers.mockResolvedValue(Response.json([post(1, "bug", "2026-12-01T00:00:00Z")]));
  const { result } = renderHook(() => useBoard("bug"));
  await waitFor(() => expect(result.current.isLoading).toBe(false));
  act(() => result.current.add(post(2, "bug", "2026-12-25T00:00:00Z")));
  act(() => result.current.add(post(3, "suggestion", "2026-12-25T00:00:00Z")));
  expect(result.current.active.map(({ id }) => id)).toEqual([2, 1]);
});
