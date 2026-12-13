import { expect, test } from "bun:test";
import type { MilestoneScroll } from "@/components/frenzy/FrenzyMilestoneGroup";
import { milestoneScroll } from "@/components/frenzy/FrenzyTeamSections";

const CASES: [number[], MilestoneScroll[]][] = [
  [[4], [null]],
  [[2, 5], [null, "sm"]],
  [[6, 3, 9], ["xl", null, "xl"]],
  [[0, 3, 9], [null, null, "xl"]],
  [[3, 3], [null, "sm"]],
  [[1, 2, 3, 4], [null, null, null, null]],
];

test.each(CASES)("milestoneScroll for counts %p", (counts, scroll) => {
  expect(counts.map((_, i) => milestoneScroll(counts, i))).toEqual(scroll);
});
