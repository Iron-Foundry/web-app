import { afterEach, expect, test } from "bun:test";
import { cleanup, render, within } from "@testing-library/react";
import { Target } from "lucide-react";
import { FrenzyTeamRail, type RailEntry } from "@/components/frenzy/FrenzyTeamRail";

const SPRITE = "https://osrsclans.cc/api/v1/osrs/sprites/197.webp";
const ENTRIES: RailEntry[] = [
  { id: "frenzy-priorities", label: "Priorities", group: "Plan", icon: Target },
  { id: "frenzy-easy", label: "Easy", group: "Items", icon: SPRITE },
  { id: "frenzy-charts", label: "Charts", group: "Goals" },
];

afterEach(cleanup);

test("each rail link shows its own icon", () => {
  const view = render(<FrenzyTeamRail entries={ENTRIES} />);
  for (const nav of view.getAllByRole("navigation", { name: "Team sections" })) {
    const [lucide, sprite, plain] = within(nav).getAllByRole("link");
    expect(lucide!.querySelector("svg")).not.toBeNull();
    expect(sprite!.querySelector("img")?.getAttribute("src")).toBe(SPRITE);
    expect(plain!.querySelector("svg, img")).toBeNull();
  }
});
