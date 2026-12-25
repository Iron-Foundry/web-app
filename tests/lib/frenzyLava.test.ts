import { describe, expect, test } from "bun:test";
import { groupBoxes, type Box } from "@/components/frenzy/lava/groupBoxes";
import { crossingOf } from "@/components/frenzy/lava/lavaPainter";
import { blobsOf } from "@/components/frenzy/lava/liquidFlow";
import { fillLiquid } from "@/components/frenzy/lava/liquidPaint";
import { liquidShape } from "@/components/frenzy/lava/liquidShape";

const box = (left: number, top: number, right: number, bottom: number): Box => ({ left, top, right, bottom });
const shapeFor = (width: number, room: number) => liquidShape(width, [150, 300, 450].map((bottom) => ({ bottom, crossing: { x: width / 2, room } })));

describe("groupBoxes", () => {
  test("joins rows that touch, through others", () => {
    const [first, , last] = groupBoxes([box(0, 0, 100, 50), box(0, 50, 100, 90), box(0, 91, 100, 140)]);
    expect(first).toEqual(box(0, 0, 100, 140));
    expect(last).toBe(first!);
  });
  test("keeps rows with a gap apart", () => {
    expect(groupBoxes([box(0, 0, 100, 50), box(0, 60, 100, 90)])).toEqual([box(0, 0, 100, 50), box(0, 60, 100, 90)]);
  });
  test("joins cells beside each other", () => {
    expect(groupBoxes([box(0, 0, 80, 50), box(96, 0, 180, 50)])[0]).toEqual(box(0, 0, 180, 50));
  });
});

test.each([
  [[[0, 40], [60, 100]], { x: 50, room: 20 }],
  [[[0, 46], [54, 100]], null],
  [[], { x: 24, room: 48 }],
] as [[number, number][], { x: number; room: number } | null][])("crossingOf(%p) is %p", (filled, crossing) => {
  expect(crossingOf(filled, 100, 0)).toEqual(crossing);
});

test.each([[1200, 300], [760, 44], [350, 24], [90, 12]])("blobs stay beside the content, width %i room %i", (width, room) => {
  const { falls } = shapeFor(width, room);
  for (let seconds = 1000; seconds < 1010; seconds += 0.25) {
    for (const fall of falls) {
      for (const { x, y, across } of blobsOf(fall, seconds)) if (y > fall.top && y < fall.end) expect(Math.abs(x - fall.x) + across).toBeLessThanOrEqual(room / 2 + 0.001);
    }
  }
});

test("a row without a crossing gets no fall", () => {
  const { feet, falls } = liquidShape(400, [{ bottom: 150, crossing: null }, { bottom: 300, crossing: null }]);
  expect([feet.length, falls.length]).toEqual([2, 0]);
});

test("the foot is drawn and the row above is clear", () => {
  const [width, height] = [200, 150];
  const pixels = new Uint8ClampedArray(width * height * 4);
  fillLiquid(pixels, new Float32Array(width * height), { left: 0, top: 0, width, height }, liquidShape(width, [{ bottom: height, crossing: null }]), 1000);
  const alphaAt = (x: number, y: number): number => pixels[(y * width + x) * 4 + 3]!;
  expect(Array.from({ length: 26 }, (_, i) => alphaAt(100, height - 1 - i)).some((alpha) => alpha === 255)).toBe(true);
  expect(alphaAt(100, 60)).toBe(0);
});
