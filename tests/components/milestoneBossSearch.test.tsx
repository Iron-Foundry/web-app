import { afterEach, expect, mock, test } from "bun:test";
import { useState } from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import type { FrenzyMilestone } from "@/types/frenzyTemplate";

const BOSSES = ["Artio", "Callisto", "Vorkath"].map((name) => ({ name, slug: name.toLowerCase(), icon_url: "" }));
const frenzyHooks = { ...(await import("@/hooks/useFrenzy")) };
const referenceHooks = { ...(await import("@/hooks/useReference")) };
mock.module("@/hooks/useFrenzy", () => ({ ...frenzyHooks, useOsrsBosses: () => ({ data: BOSSES }) }));
mock.module("@/hooks/useReference", () => ({ ...referenceHooks, useEfficiencyRates: () => ({ data: [] }) }));

const { MilestoneEditor } = await import("@/components/frenzy/admin/MilestoneEditor");

let saved: Record<string, FrenzyMilestone[]> = {};

function Harness(): React.ReactElement {
  const [milestones, setMilestones] = useState<Record<string, FrenzyMilestone[]>>({});
  saved = milestones;
  return <MilestoneEditor milestones={milestones} activities={[]} pointsPerEhb={null} onChange={setMilestones} />;
}

function listed(view: ReturnType<typeof render>): (string | null)[] {
  return view.getAllByRole("button").map((b) => b.textContent);
}

afterEach(cleanup);

test("a picked boss leaves the next row's search", () => {
  const view = render(<Harness />);
  fireEvent.click(view.getByText(/Add Kill Count/));
  fireEvent.focus(view.getAllByPlaceholderText("Boss name...")[0]!);
  fireEvent.mouseDown(view.getByText("Callisto"));
  fireEvent.click(view.getByText(/Add Kill Count/));
  fireEvent.focus(view.getAllByPlaceholderText("Boss name...")[1]!);

  expect(listed(view)).toContain("Artio");
  expect(listed(view)).not.toContain("Callisto");
});

test("group joins up to three bosses", () => {
  const view = render(<Harness />);
  fireEvent.click(view.getByText(/Add Kill Count/));
  for (const [i, boss] of ["Callisto", "Artio", "Vorkath"].entries()) {
    if (i > 0) fireEvent.click(view.getByText("Group"));
    fireEvent.focus(view.getAllByPlaceholderText("Boss name...")[i]!);
    if (i > 0) expect(listed(view)).not.toContain("Callisto");
    fireEvent.mouseDown(view.getByText(boss));
  }

  expect(saved.killcount?.[0]?.name).toBe("Callisto / Artio / Vorkath");
  expect(view.getByText("Group").closest("button")?.disabled).toBe(true);
});
