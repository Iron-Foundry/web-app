import { describe, expect, test } from "bun:test";
import { gameSource, withTrustedSource } from "@/lib/frenzySubmission";

describe("withTrustedSource", () => {
  test.each([
    [["trackscape"], "clansocket", true, ["trackscape", "clansocket"]],
    [["clansocket"], "clansocket", true, ["clansocket"]],
    [["trackscape", "clansocket"], "clansocket", false, ["trackscape"]],
  ])("%p with %s set to %p gives %p", (trusted, source, on, expected) => {
    expect(withTrustedSource(trusted, source, on)).toEqual(expected);
  });
});

describe("gameSource", () => {
  test.each([
    ["clansocket", { loot_source: "Artio" }, "Artio"],
    ["clansocket", { loot_source: null }, null],
    ["web", { loot_source: "Artio" }, null],
  ])("%s with %p gives %p", (source, payload, expected) => {
    expect(gameSource({ source, submission_type: "item", payload })).toBe(expected);
  });
});
