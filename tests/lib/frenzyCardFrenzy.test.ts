import { expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { cardPoints } from "@/lib/frenzy";
import { FRENZY_FACTOR, isFrenzyCard } from "@/lib/frenzyCard";
import type { FrenzyItem, FrenzySource } from "@/types/frenzyTemplate";

const FIXTURE = join(import.meta.dir, "../../../fixtures/frenzy_card_frenzy.json");

interface Case {
  items: Pick<FrenzyItem, "name" | "points" | "required" | "duplicate_required">[];
  obtained: Record<string, number>;
  frenzy: boolean;
  card_points: number;
}

test.skipIf(!existsSync(FIXTURE))("card Frenzy matches the API's shared fixture", () => {
  const fixture = JSON.parse(readFileSync(FIXTURE, "utf8")) as { factor: number; cases: Case[] };
  expect(fixture.factor).toBe(FRENZY_FACTOR);
  for (const c of fixture.cases) {
    const source = { name: "Card", hovertext: "", icon_url: "", items: c.items } as FrenzySource;
    const progress = Object.fromEntries(Object.entries(c.obtained).map(([name, n]) => [`Easy.Card.${name}`, n]));
    expect(isFrenzyCard("Easy", source, progress)).toBe(c.frenzy);
    expect(cardPoints("Easy", source, progress, 1)).toBe(c.card_points);
  }
});
