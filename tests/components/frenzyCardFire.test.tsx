import { afterEach, expect, test } from "bun:test";
import { cleanup, render } from "@testing-library/react";
import { FrenzySourceCard } from "@/components/frenzy/FrenzySourceCard";
import type { FrenzySource } from "@/types/frenzyTemplate";

afterEach(cleanup);

const item = (name: string, required: number) => ({
  name, points: 100, required, duplicate_required: 1, icon_url: null, drop_denom: null, kph: null,
});
const ZULRAH: FrenzySource = { name: "Zulrah", hovertext: "", icon_url: "", items: [item("Tanzanite fang", 6), item("Magic fang", 1)] };

test.each([
  [{ "Hard.Zulrah.Tanzanite fang": 1, "Hard.Zulrah.Magic fang": 1 }, true],
  [{ "Hard.Zulrah.Tanzanite fang": 6 }, false],
])("card fire for progress %p is %p", (progress, burning) => {
  const view = render(<FrenzySourceCard tierName="Hard" source={ZULRAH} itemProgress={progress} factor={1} />);
  expect(view.container.querySelector("article")?.classList.contains("frenzy-fire")).toBe(burning);
  expect(view.container.querySelector(".frenzy-fire-layer") !== null).toBe(burning);
});
