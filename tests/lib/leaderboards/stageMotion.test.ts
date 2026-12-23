import { describe, expect, test } from "bun:test";
import { solidEdges } from "@/components/leaderboards/stage/drawnBox";
import { glide } from "@/components/leaderboards/stage/glide";
import { apart, playerColumns, spread } from "@/components/leaderboards/stage/mountainLayout";

describe("mountain layout", () => {
  test("close players move apart in order", () => {
    const moved = apart([0.1, 0, 0.1], 0.5);
    const [left, middle, right] = [...moved].sort((a, b) => a - b) as [number, number, number];
    expect(moved.indexOf(left)).toBe(1);
    expect(middle - left).toBeGreaterThanOrEqual(0.499);
    expect(right - middle).toBeGreaterThanOrEqual(0.499);
  });

  test("raised players face the front", () => {
    const { turn, places } = spread([{ x: -1, z: -2 }, { x: 1, z: -2 }], 0.6);
    const depths = places.map(({ x, z }) => z * Math.cos(turn) - x * Math.sin(turn));
    expect(Math.min(...depths)).toBeGreaterThan(0);
  });

  test("no two columns share a place", () => {
    const columns = playerColumns(Array.from({ length: 200 }, (_, i) => 200 - i));
    expect(new Set(columns.map(({ x, z }) => `${x.toFixed(3)} ${z.toFixed(3)}`)).size).toBe(200);
  });
});

test("a glide ends at its goal", () => {
  const moving = { at: 0, speed: 0 };
  for (let i = 0; i < 400; i += 1) glide(moving, 1, 4, 1 / 60);
  expect(moving).toEqual({ at: 1, speed: 0 });
});

test("clear pixels do not widen a figure", () => {
  const pixels = new Uint8Array(4 * 4 * 4);
  pixels[(1 * 4 + 2) * 4 + 3] = 255;
  pixels[3] = 40;
  expect(solidEdges(pixels, 4)).toEqual({ left: 2, right: 2, low: 1, high: 1 });
  expect(solidEdges(new Uint8Array(64), 4)).toBeNull();
});
