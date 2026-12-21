import { describe, expect, test } from "bun:test";
import { settledFrame } from "@/components/frenzy/players/three/fit";
import type { Shape } from "@/components/frenzy/players/three/stage";

const shape = (across: number, top: number): Shape => ({ across, top, right: 0 });

describe("settled frame", () => {
  test("waits until all stages are measured", () => {
    const outlines = new Map<string, Shape | undefined>([["a", shape(4, 3)]]);
    expect(settledFrame(["a", "b"], outlines)).toBeNull();
    outlines.set("b", shape(2, 7));
    expect(settledFrame(["a", "b"], outlines)).toEqual({ across: 4, top: 7 });
  });

  test("a failed stage does not block", () => {
    const outlines = new Map<string, Shape | undefined>([["a", shape(4, 3)], ["b", undefined]]);
    expect(settledFrame(["a", "b"], outlines)).toEqual({ across: 4, top: 3 });
  });
});
