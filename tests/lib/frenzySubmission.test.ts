import { describe, expect, test } from "bun:test";
import { gameSource } from "@/lib/frenzySubmission";

describe("gameSource", () => {
  test.each([
    ["clansocket", { loot_source: "Artio" }, "Artio"],
    ["clansocket", { loot_source: null }, null],
    ["web", { loot_source: "Artio" }, null],
  ])("%s with %p gives %p", (source, payload, expected) => {
    expect(gameSource({ source, submission_type: "item", payload })).toBe(expected);
  });
});
