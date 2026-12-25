import { describe, expect, test } from "bun:test";
import {
  fmtCompetitionLabel,
  fmtGained,
} from "@/lib/competitions";

describe("fmtCompetitionLabel", () => {
  test("humanises snake_case metrics", () => {
    expect(fmtCompetitionLabel("chambers_of_xeric")).toBe("Chambers Of Xeric");
  });
});

describe("fmtGained", () => {
  test("formats skill xp with M/K suffixes", () => {
    const skill = "attack";
    expect(fmtGained(2_500_000, skill)).toBe("2.50M xp");
    expect(fmtGained(12_000, skill)).toBe("12K xp");
    expect(fmtGained(500, skill)).toBe("500 xp");
  });

  test("formats non-skill metrics with thousands separators", () => {
    expect(fmtGained(1234, "zulrah")).toBe((1234).toLocaleString());
  });
});
