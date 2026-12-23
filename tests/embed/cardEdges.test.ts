import { expect, test } from "bun:test";
import type { Card } from "@/embed/cards/card";
import { boardCard, homeCard, RULES_CARD } from "@/embed/cards/clanCards";
import { cardNode } from "@/embed/drawnCards";
import { renderTextLayer } from "@/embed/render";

const [WIDTH, HEIGHT, MARGIN] = [800, 420, 14];
const ROWS = ["typical jon", "Sr6", "WWWWWWWWWWWW"].map((name, i) => ({ name, value: 1_037_806 - i }));
const LONG: Card = {
  loop: "lake",
  text: { kicker: "Competition, 415 players", title: "Skill of the week: Runecraft and Construction, second round", line: "Runecraft, Construction, 20 Nov to 27 Nov", places: ROWS.map(({ name, value }) => ({ name, value: String(value) })) },
};

const CARDS: [string, Card][] = [
  ["home", homeCard({ member_count: 421, total_ehb: 135_296 }, { total_gp: 61_100_000_000 })],
  ["rules", RULES_CARD],
  ["ranking", boardCard("ranking", ROWS, 695)!],
  ["long", LONG],
];

test.each(CARDS)("the %s text keeps a margin", async (_name, card) => {
  const pixels = await renderTextLayer(cardNode(card), WIDTH);
  const isDrawn = (x: number, y: number): boolean => pixels[(y * WIDTH + x) * 4 + 3]! > 0;
  const outside: string[] = [];
  for (let y = 0; y < HEIGHT; y += 1) {
    for (let x = 0; x < WIDTH; x += 1) {
      const isEdge = x < MARGIN || y < MARGIN || x >= WIDTH - MARGIN || y >= HEIGHT - MARGIN;
      if (isEdge && isDrawn(x, y)) outside.push(`${x},${y}`);
    }
  }
  expect(outside.slice(0, 3)).toEqual([]);
});
