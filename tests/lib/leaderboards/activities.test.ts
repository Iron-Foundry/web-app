import { expect, test } from "bun:test";
import { placeOfActivity, sizeBounds } from "@/lib/leaderboards/activities";

test.each([
  ["Chambers of Xeric (Team Size: Solo)", "Chambers of Xeric", "Normal", "Solo"],
  ["Chambers of Xeric Challenge Mode (Team Size: 24+ players)", "Chambers of Xeric", "Challenge Mode", "24+"],
  ["Theatre of Blood: Hard mode (Team Size: 5 players)", "Theatre of Blood", "Hard", "5"],
  ["Tombs of Amascut (team size: 1) Expert mode", "Tombs of Amascut", "Expert", "Solo"],
  ["Hallowed Sepulchre (Floor 5)", "Hallowed Sepulchre", "Floor 5", ""],
  ["TzHaar-Ket-Rak's Third Challenge", "TzHaar-Ket-Rak's Challenges", "Third", ""],
  ["Vardorvis (Awakened)", "Vardorvis", "Awakened", ""],
  ["Vardorvis", "Vardorvis", "Normal", ""],
  ["Zulrah", "Zulrah", "", ""],
])("%s has its board, mode and size", (activity, board, mode, size) => {
  expect(placeOfActivity(activity)).toEqual({ board, mode, size });
});

test.each([
  ["3", 3, 3],
  ["11-15", 11, 15],
  ["24+", 24, Infinity],
  ["Solo", 1, 1],
])("team size %s has its bounds", (size, least, most) => {
  expect(sizeBounds(size)).toEqual({ least, most });
});
