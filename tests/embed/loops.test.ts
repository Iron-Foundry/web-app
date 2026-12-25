import { expect, test } from "bun:test";
import { BOARD_NAMES, boardCard, homeCard, PAGE_NAMES, pageCard, RULES_CARD } from "@/embed/cards/clanCards";
import { drawnCard } from "@/embed/drawnCards";
import { readGif } from "@/embed/gif/gifFile";
import { playerLoop, podiumLoop, readLoop } from "@/embed/loops";

const TEXT_COLOURS = 40;
/** All 96 frames are written and read again, which takes more than bun's 5 s on a busy computer. */
const WHOLE_CARD_MS = 30_000;
const GEMS = ["sapphire", "emerald", "ruby", "diamond", "dragonstone", "onyx", "zenyte"];
const LOOPS = new Set([
  homeCard(null, null).loop, RULES_CARD.loop, "lake", "guide", "podium",
  ...PAGE_NAMES.map((name) => pageCard(name)!.loop),
  ...BOARD_NAMES.map((name) => boardCard(name, [], null)!.loop),
  ...GEMS.map(playerLoop),
]);

test.each([...LOOPS])("the loop %s takes a text", async (name) => {
  const { width, height, frames } = await readLoop(name);
  const used = new Uint8Array(256);
  for (const { pixels } of frames) for (let spot = 0; spot < pixels.length; spot += 1) used[pixels[spot]!] = 1;
  expect([width, height, frames.length]).toEqual([800, 420, 96]);
  expect(used.filter((isUsed) => !isUsed).length).toBeGreaterThanOrEqual(TEXT_COLOURS);
});

test("raid modes share one boss loop", () => {
  expect(podiumLoop("tombs_of_amascut_expert")).toBe("boss-tombs_of_amascut");
  expect(podiumLoop("sailing")).toBe("podium");
});

test("a drawn card keeps all its frames", async () => {
  const drawn = readGif(await drawnCard(RULES_CARD));
  expect(drawn.frames).toHaveLength(96);
  expect(drawn.frames[0]!.pixels).not.toEqual((await readLoop("rules")).frames[0]!.pixels);
}, WHOLE_CARD_MS);
