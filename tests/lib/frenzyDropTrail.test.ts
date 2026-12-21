import { describe, expect, test } from "bun:test";
import { climbFade, priceColour, rarityOf, smallItemImage } from "@/lib/frenzyDropTrail";

describe("drop trail", () => {
  test.each([
    [null, 0x3fc7c0],
    [5_000, 0x3fc7c0],
    [1_000_000, 0xffcf3a],
    [2_000_000_000, 0xff4fd8],
  ])("price %p takes colour %p", (price, colour) => {
    expect(priceColour(price)).toBe(colour);
  });

  test("price between stops mixes them", () => {
    const mid = priceColour(Math.round(10 ** 6.5));
    expect(mid).not.toBe(0xffcf3a);
    expect(mid).not.toBe(0xff8a1f);
  });

  test.each([
    [null, 0],
    [1, 0],
    [100, 0.5],
    [50_000, 1],
  ])("drop rate 1 in %p is rarity %p", (denom, rarity) => {
    expect(rarityOf(denom)).toBeCloseTo(rarity);
  });

  test("drop is hidden at both ends", () => {
    expect(climbFade(0)).toBe(0);
    expect(climbFade(0.97)).toBe(0);
    expect(climbFade(0.5)).toBe(1);
  });

  test.each([
    ["https://api.ironfoundry.cc/reference/osrs/images/items/4151.webp", "https://api.ironfoundry.cc/reference/osrs/images/items/4151.webp?scale=2"],
    ["/reference/osrs/images/items/4151.webp", "/reference/osrs/images/items/4151.webp?scale=2"],
    ["https://oldschool.runescape.wiki/images/Whip.png", "https://oldschool.runescape.wiki/images/Whip.png"],
  ])("item image %p becomes %p", (url, small) => {
    expect(smallItemImage(url)).toBe(small);
  });
});
