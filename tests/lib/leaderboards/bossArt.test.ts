import { expect, test } from "bun:test";
import { npcImageUrl } from "@/api/osrsAssets";
import { bossArt } from "@/lib/leaderboards/bossArt";
import { BOSS_FIGURE, BOSS_SHELVES, NAMED_MODEL } from "@/lib/leaderboards/bossData";

const YAMA = "https://osrsclans.cc/api/v1/osrs/npcs/14176/animations/12143.glb";

test("a named boss takes its model's still", () => {
  expect(bossArt("yama", { gear: {}, bosses: { Yama: YAMA } })).toMatchObject({ model: YAMA, still: npcImageUrl(14176) });
});

test("each boss on a shelf has art", () => {
  const bosses = Object.values(BOSS_SHELVES).flat();
  expect(bosses.filter((metric) => !BOSS_FIGURE[metric]?.idle && !NAMED_MODEL[metric])).toEqual([]);
  expect(new Set(bosses).size).toBe(bosses.length);
});
