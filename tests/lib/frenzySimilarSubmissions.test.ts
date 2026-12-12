import { describe, expect, test } from "bun:test";
import { similarSubmissions, similarWarning } from "@/lib/frenzySimilarSubmissions";
import type { MySubmission } from "@/types/frenzySubmission";

const NOW = new Date("2026-12-12T12:00:00Z");

function sub(over: Partial<MySubmission> & { item?: string }): MySubmission {
  const { item = "Vorkath's head", ...rest } = over;
  return {
    id: 1,
    team_id: 1,
    source: "clansocket",
    submission_type: "item",
    payload: { item_name: item, source_name: "Vorkath", loot_source: "Vorkath" },
    proof_urls: [],
    status: "approved",
    auto_approved: true,
    review_notes: null,
    submitted_at: "2026-12-12T11:31:00Z",
    ...rest,
  };
}

describe("similarSubmissions", () => {
  test.each([
    ["an accepted copy", sub({}), 1],
    ["a held copy in another case", sub({ status: "pending", item: "VORKATH'S HEAD" }), 1],
    ["a rejected copy", sub({ status: "rejected" }), 0],
    ["another item", sub({ item: "Draconic visage" }), 0],
    ["a copy older than 30 minutes", sub({ submitted_at: "2026-12-12T11:29:00Z" }), 0],
    ["an activity", sub({ submission_type: "activity" }), 0],
  ])("%s", (_name, mine, count) => {
    expect(similarSubmissions([mine], "Vorkath's head", NOW)).toHaveLength(count);
  });
});

test("similarWarning names the outcome and asks", () => {
  const text = similarWarning([sub({ status: "pending", source: "web" })], "en-GB");
  expect(text.startsWith("A similar submission from your account already exists for this item: Vorkath's head from Vorkath, held for review (")).toBe(true);
  expect(text.endsWith("\n\nSend anyways?")).toBe(true);
});
