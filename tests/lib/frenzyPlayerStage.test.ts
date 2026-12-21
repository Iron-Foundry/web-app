import { describe, expect, test } from "bun:test";
import { STONE_WALL, stageBackground } from "@/lib/frenzyPlayerStage";
import { TEAM_COLORS } from "@/lib/frenzy";

const TEAM = TEAM_COLORS[0] as string;

describe("stage backdrop", () => {
  test.each([
    ["duel", true],
    ["boss", false],
  ] as const)("%s stage wall is %p", (view, walled) => {
    const background = String(stageBackground(view, TEAM).background);
    expect(background.includes(STONE_WALL)).toBe(walled);
    expect(background).toContain(`color-mix(in srgb, ${TEAM} `);
  });
});
