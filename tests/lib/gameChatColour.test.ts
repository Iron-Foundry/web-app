import { describe, expect, test } from "bun:test";
import { chatSegments, stripColours, wrapInColour } from "@/lib/gameChatColour";

describe("wrapInColour", () => {
  test("wraps the selection and puts the caret after it", () => {
    expect(wrapInColour("Frenzy starts now", 0, 6, "c81e1e", 200)).toEqual({
      text: "<col=c81e1e>Frenzy</col> starts now",
      caret: 24,
    });
  });

  test("puts an empty pair at the caret", () => {
    expect(wrapInColour("Go ", 3, 3, "2f8f37", 200)).toEqual({ text: "Go <col=2f8f37></col>", caret: 15 });
  });

  test("refuses a result over the limit", () => {
    expect(wrapInColour("x".repeat(183), 0, 1, "2f8f37", 200)).toBeNull();
  });
});

test("segments follow open and close tags", () => {
  expect(chatSegments("A <col=C81E1E>red</col> and <col=2f8f37>green")).toEqual([
    { text: "A ", hex: null },
    { text: "red", hex: "c81e1e" },
    { text: " and ", hex: null },
    { text: "green", hex: "2f8f37" },
  ]);
});

test("strip removes every colour tag", () => {
  expect(stripColours("<col=c81e1e>Hi</col> there")).toBe("Hi there");
});
