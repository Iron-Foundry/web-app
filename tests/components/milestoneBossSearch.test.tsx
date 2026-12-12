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

test("group joins a second boss into the name", () => {
  const view = render(<Harness />);
  fireEvent.click(view.getByText(/Add Kill Count/));
  fireEvent.focus(view.getByPlaceholderText("Boss name..."));
  fireEvent.mouseDown(view.getByText("Callisto"));
  fireEvent.click(view.getByText("Group"));
  fireEvent.focus(view.getAllByPlaceholderText("Boss name...")[1]!);

  expect(listed(view)).not.toContain("Callisto");
  fireEvent.mouseDown(view.getByText("Artio"));
  expect(saved.killcount?.[0]?.name).toBe("Callisto / Artio");
});
