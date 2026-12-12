import { describe, expect, test } from "bun:test";
import { cardEntries, entryBody, entryWhere, searchEntries } from "@/lib/frenzyCardEntries";
import type { FrenzyItem } from "@/types/frenzyTemplate";

function item(name: string): FrenzyItem {
  return { name, points: 1, required: 1, duplicate_required: 0, icon_url: null, drop_denom: null, kph: null };
}

const step = {
  tier1: 1, tier2: 2, tier3: 3, tier4: 4,
  tier1_points: 1, tier2_points: 1, tier3_points: 1, tier4_points: 1,
  multiplier: 1, req_factor: 1,
};
const BOARD = {
  tiers: {
    "Tier 2": { order: 1, sources: [{ name: "Zulrah", hovertext: "", icon_url: "", items: [item("Tanzanite fang")] }] },
    "Tier 1": { order: 0, sources: [{ name: "Vorkath", hovertext: "", icon_url: "", items: [item("Vorkath's head")] }] },
  },
  activities: [{ name: "Wintertodt", unit: "kc", ...step }],
  milestones: { experience: [{ name: "Total level", unit: "levels", ...step }] },
};

describe("card entries a player can submit", () => {
  test("items come in board order, then activities and milestones", () => {
    expect(cardEntries(BOARD).map(entryWhere)).toEqual(["Vorkath · Tier 1", "Zulrah · Tier 2", "Activity", "Milestone"]);
  });

  test.each([
    ["fang", ["Tanzanite fang"]],
    ["ZULRAH", ["Tanzanite fang"]],
    ["  ", []],
  ])("search %p finds names and sources", (query, names) => {
    expect(searchEntries(cardEntries(BOARD), query).map((e) => e.name)).toEqual(names);
  });

  test("an activity body carries its value, an item its quantity", () => {
    const [head, , todt] = cardEntries(BOARD);
    expect(entryBody(todt!, 85, null, ["p"])).toEqual({
      submission_type: "activity", name: "Wintertodt", value: 85, quantity: 1, proof_asset_ids: ["p"],
    });
    expect(entryBody(head!, 2, 312, ["p"])).toMatchObject({ item_name: "Vorkath's head", quantity: 2, kc: 312 });
  });
});
