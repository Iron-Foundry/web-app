/**
 * The trail rules of the drops on a frenzy player card (bench round 10, W3 Spiral).
 * A trail's colour is the drop's Grand Exchange price, its length the drop's rarity, and a
 * drop fades in as it leaves the floor and out before the top of its climb.
 */

/** log10 of a price, and the colour it gets: teal 10k, green 100k, gold 1m, orange 10m, magenta 100m up. */
const PRICE_STOPS: [number, number][] = [
  [4, 0x3fc7c0],
  [5, 0x7be35a],
  [6, 0xffcf3a],
  [7, 0xff8a1f],
  [8, 0xff4fd8],
];

function mixed(from: number, to: number, share: number): number {
  const channel = (shift: number): number => {
    const a = (from >> shift) & 0xff;
    const b = (to >> shift) & 0xff;
    return Math.round(a + (b - a) * share) << shift;
  };
  return channel(16) | channel(8) | channel(0);
}

/** The trail colour of a price as 0xrrggbb; a drop with no price takes the lowest stop. */
export function priceColour(price: number | null): number {
  const level = Math.log10(Math.max(price ?? 1, 1));
  const at = PRICE_STOPS.findIndex(([stop]) => level < stop);
  const first = PRICE_STOPS[0] as [number, number];
  const last = PRICE_STOPS[PRICE_STOPS.length - 1] as [number, number];
  if (at === 0) return first[1];
  if (at < 0) return last[1];
  const [low, from] = PRICE_STOPS[at - 1] as [number, number];
  const [high, to] = PRICE_STOPS[at] as [number, number];
  return mixed(from, to, (level - low) / (high - low));
}

/** How rare a drop is: 0 for every kill, 1 for 1 in 10,000 or rarer, 0 with no rate. */
export function rarityOf(dropDenom: number | null): number {
  if (!dropDenom || dropDenom <= 1) return 0;
  return Math.min(1, Math.log10(dropDenom) / 4);
}

const smooth = (from: number, to: number, v: number): number => {
  const x = Math.min(1, Math.max(0, (v - from) / (to - from)));
  return x * x * (3 - 2 * x);
};

/** How visible a drop is at `rise` (0 at the floor, 1 at the top): 0 at both ends of the climb. */
export function climbFade(rise: number): number {
  return smooth(0, 0.14, rise) * (1 - smooth(0.78, 0.97, rise));
}

/** The small form of an item image from Foundry's image route; any other address stays. */
export function smallItemImage(url: string): string {
  const parsed = new URL(url, "http://image.invalid");
  if (!parsed.pathname.includes("/reference/osrs/images/items/")) return url;
  parsed.searchParams.set("scale", "2");
  return parsed.origin === "http://image.invalid" ? `${parsed.pathname}${parsed.search}` : parsed.toString();
}
