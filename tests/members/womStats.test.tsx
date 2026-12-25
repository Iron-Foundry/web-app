import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, render } from "@testing-library/react";
import { WomStats } from "@/components/members/Profile";
import type { PlayerSnapshot } from "@/types/members";

const snapshot: PlayerSnapshot = {
  rsn: "Some Player",
  skills: { overall: 346_368_000, slayer: 122_400_000, ranged: 98_100_000, hitpoints: 91_700_000, attack: 40 },
  bosses: { zulrah: 1204, vorkath: 918 },
  activities: {},
  ehp: 5340.50991,
  ehb: 1321.98815,
  fetched_at: "2026-07-31T00:00:00+00:00",
};
const oneDecimal = (hours: number): string => hours.toLocaleString(undefined, { maximumFractionDigits: 1 });

describe("WomStats", () => {
  afterEach(cleanup);

  test("shows overall, top skills and efficiency", () => {
    const { getByText, queryByText } = render(<WomStats snapshot={snapshot} />);
    for (const text of ["346.4M", "Slayer", "Ranged", "Hitpoints", oneDecimal(5340.50991), oneDecimal(1321.98815)]) expect(getByText(text)).toBeDefined();
    expect(queryByText("Attack")).toBeNull();
    expect(queryByText("Overall")).toBeNull();
  });

  test("shows nothing for an empty snapshot", () => {
    const { container } = render(<WomStats snapshot={{ ...snapshot, skills: {}, bosses: {}, ehp: null, ehb: null }} />);
    expect(container.innerHTML).toBe("");
  });
});
