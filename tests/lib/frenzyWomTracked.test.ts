import { expect, test } from "bun:test";
import { milestoneColumns } from "@/components/frenzy/FrenzyTeamSections";
import { isWomTracked, womTrackedNames } from "@/lib/frenzyWomTracked";

const TRACKED = womTrackedNames(["Vorkath", "Calvar'ion", "Callisto", "Artio"], ["Clue Scrolls (Hard)", "Wintertodt"]);

// The same names as api-backend test_frenzy_wom_gains.py, so both sides agree on what WOM tracks.
test.each([
  ["Vorkath", true],
  ["Calvar'ion", true],
  ["Sailing", true],
  ["Clue Scrolls (Hard)", true],
  ["Wintertodt", true],
  ["Callisto / Artio", true],
  ["Callisto / Total level", false],
  ["Total level", false],
  ["Barbarian Assault", false],
])("isWomTracked %s is %s", (name, tracked) => {
  expect(isWomTracked(name, TRACKED)).toBe(tracked);
});

test.each([
  [1, ""],
  [2, "sm:grid-cols-2"],
  [3, "sm:grid-cols-2 xl:grid-cols-3"],
])("milestoneColumns for %i groups", (groups, columns) => {
  expect(milestoneColumns(groups)).toBe(columns);
});
