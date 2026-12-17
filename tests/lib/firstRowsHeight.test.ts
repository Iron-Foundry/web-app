import { expect, test } from "bun:test";
import { firstRowsHeight } from "@/hooks/useFirstRowsHeight";

test.each([
  [[0, 63, 126, 189], undefined],
  [[0, 63, 126, 189, 252, 327], 252],
])("caps the list at the fifth row", (tops, height) => {
  expect(firstRowsHeight(tops, 4)).toBe(height);
});
