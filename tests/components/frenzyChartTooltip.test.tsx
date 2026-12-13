import { afterEach, expect, test } from "bun:test";
import { cleanup, render } from "@testing-library/react";
import { FrenzyChartTooltip } from "@/components/frenzy/FrenzyChartTooltip";

afterEach(cleanup);

const PAYLOAD = [
  { name: "Gold Rush", value: 1200 },
  { name: "Iron Will", value: 4300 },
  { name: "Blue Steel", value: 2500 },
];

test.each([undefined, 2])("tooltip lists the highest first, limit %p", (limit) => {
  const view = render(<FrenzyChartTooltip active payload={PAYLOAD} limit={limit} />);
  const names = view.getAllByText(/Gold Rush|Iron Will|Blue Steel/).map((el) => el.textContent);
  expect(names).toEqual(["Iron Will", "Blue Steel", "Gold Rush"].slice(0, limit ?? 3));
});
