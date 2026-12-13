import { afterEach, expect, mock, test } from "bun:test";
import { useState } from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import type { FrenzyItem } from "@/types/frenzyTemplate";

const frenzyHooks = { ...(await import("@/hooks/useFrenzy")) };
const clansHooks = { ...(await import("@/hooks/useOsrsClans")) };
mock.module("@/hooks/useFrenzy", () => ({ ...frenzyHooks, useOsrsItems: () => ({ data: [] }) }));
mock.module("@/hooks/useOsrsClans", () => ({
  ...clansHooks,
  useItemLootRates: () => ({ data: [], isPending: false, isFetching: false, isLoading: false, isError: false }),
}));

const { FrenzyItemRow } = await import("@/components/frenzy/admin/FrenzyItemRow");

const NO_KILL_RATE: FrenzyItem = {
  name: "Dragon warhammer",
  points: 0,
  required: 1,
  duplicate_required: 1,
  icon_url: null,
  drop_denom: 5000,
  kph: null,
  rate_source: "Lizardman shaman#Main",
  kill_rate_source: null,
  rate_category: null,
};

let saved: FrenzyItem = NO_KILL_RATE;

function Harness(): React.ReactElement {
  const [item, setItem] = useState(NO_KILL_RATE);
  saved = item;
  return <FrenzyItemRow item={item} onUpdate={setItem} onRemove={() => {}} />;
}

afterEach(cleanup);

test("kph field stays while typing a kill rate", () => {
  const view = render(<Harness />);
  const kph = (): HTMLInputElement => view.getAllByRole("spinbutton").at(-1) as HTMLInputElement;
  fireEvent.change(kph(), { target: { value: "9" } });
  fireEvent.change(kph(), { target: { value: "90" } });
  expect(saved.kph).toBe(90);
});
