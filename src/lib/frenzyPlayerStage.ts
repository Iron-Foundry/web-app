import type { CSSProperties } from "react";
import { spriteImageUrl } from "@/api/osrsAssets";
import type { StageView } from "@/components/frenzy/players/three/stage";

/** The game's STONE_BRICK01 texture, the wall behind a duel. */
export const STONE_WALL = spriteImageUrl(5605, 0, "2");

// The team colours are hsl() strings (TEAM_COLORS in lib/frenzy.ts), so a share of a colour is
// a color-mix, never a hex alpha appended to it.
const share = (team: string, percent: number): string => `color-mix(in srgb, ${team} ${percent}%, transparent)`;

/**
 * The backdrop of a stage box under its models. A duel stands in a stone hall with a pool of
 * light in the team colour where the models stand. A boss tile keeps the team wash.
 */
export function stageBackground(view: StageView, team: string): CSSProperties {
  if (view === "boss") {
    return { background: `radial-gradient(60% 70% at 50% 70%, ${share(team, 33)}, transparent 72%)` };
  }
  return {
    background: [
      `radial-gradient(55% 45% at 50% 88%, ${share(team, 55)}, transparent 75%)`,
      "linear-gradient(to bottom, rgb(0 0 0 / 0.7), rgb(0 0 0 / 0.25) 55%, rgb(0 0 0 / 0.55))",
      `url("${STONE_WALL}") center / 64px 64px repeat`,
    ].join(", "),
    imageRendering: "pixelated",
  };
}
