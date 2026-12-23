/** Runs in the browser of bake.mjs and draws one loop with the product's own 3D scenes, frame by frame on a clock the script moves. */
import type { LeaderboardModels } from "@/api/reference";
import { createArenaScene } from "@/components/leaderboards/stage/arenaScene";
import { createMountainScene } from "@/components/leaderboards/stage/mountainScene";
import type { RankedPlayer } from "@/components/leaderboards/stage/raisedPlayers";
import { stageFont } from "@/components/leaderboards/stage/shapes";
import { GEM_RANK_HEX } from "@/lib/leaderboardRanks";
import { playerOutfit } from "@/lib/leaderboards/outfits";
import { rankedMembers } from "@/lib/leaderboards/ranking";
import type { RankingPlayer } from "@/types/leaderboard";
import { createLake } from "./lake";
import { FRAMES, LOOP } from "./loop";
import { loopShots, type Shot } from "./shots";

const CARD = [1200, 630] as const;
const LOOP_SIZE = [800, 420] as const;
const GROUND = "#0a0b0e";
const DARK = "rgba(10,11,14,0.74)";
const BARE_COLUMN = "#6d4a3c";
const CLIFF_FADE = 210;
/** The models load and the boss rises in this many steps before the first frame is kept. */
const WARM_UP = 120;

interface Bake {
  models: LeaderboardModels;
  players: RankingPlayer[];
}

declare global {
  interface Window {
    tickClock: (ms: number) => void;
    linkCards: { names: (bake: Bake) => string[]; draw: (name: string, bake: Bake) => Promise<string[]> };
  }
}

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));

function rankedPlayers({ models, players }: Bake): RankedPlayer[] {
  return rankedMembers(players).map(({ rsn, points, gem }) => ({ name: rsn, points, model: playerOutfit(models.gear, { rank: gem }), cap: (gem && gem.toLowerCase() in models.gear && GEM_RANK_HEX[gem]) || BARE_COLUMN }));
}

async function openScene(shot: Shot, bake: Bake): Promise<HTMLCanvasElement> {
  const host = document.createElement("div");
  host.style.cssText = `position:fixed;left:0;top:0;width:${shot.view.width}px;height:${shot.view.height}px`;
  document.body.replaceChildren(host);
  if (shot.scene === "mountain") createMountainScene(host, rankedPlayers(bake), () => {});
  else if (shot.scene === "lake") await createLake(host, shot.lake);
  else createArenaScene(host, () => {}).show(shot.cast);
  return host.querySelector("canvas")!;
}

function canvasOf([width, height]: readonly [number, number]): CanvasRenderingContext2D {
  const ctx = Object.assign(document.createElement("canvas"), { width, height }).getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  return ctx;
}

/** The shade the text stands on: all of the card, or its left side. */
function shadeOf(ctx: CanvasRenderingContext2D, isDark = false): string | CanvasGradient {
  if (isDark) return DARK;
  const shade = ctx.createLinearGradient(0, 0, CARD[0], 0);
  shade.addColorStop(0, "rgba(10,11,14,0.94)");
  shade.addColorStop(0.34, "rgba(10,11,14,0.8)");
  shade.addColorStop(0.58, "rgba(10,11,14,0)");
  return shade;
}

/** The cliff of the lake is taller than the card, so its top fades into the ground. */
function cliffFade(ctx: CanvasRenderingContext2D): CanvasGradient {
  const fade = ctx.createLinearGradient(0, 0, 0, CLIFF_FADE);
  fade.addColorStop(0, "rgba(10,11,14,1)");
  fade.addColorStop(0.15, "rgba(10,11,14,0.94)");
  fade.addColorStop(1, "rgba(10,11,14,0)");
  return fade;
}

/** All frames of a loop, as PNG addresses. */
async function draw(name: string, bake: Bake): Promise<string[]> {
  await stageFont();
  const shot = loopShots(bake.models)[name]!;
  const scene = await openScene(shot, bake);
  for (let i = 0; i < WARM_UP; i += 1) {
    window.tickClock(40);
    await wait(20);
  }
  const full = canvasOf(CARD);
  const small = canvasOf(LOOP_SIZE);
  const shades = [shadeOf(full, shot.isDark), ...(shot.scene === "lake" ? [cliffFade(full)] : [])];
  const { x, y, width, height } = shot.view;
  const frames: string[] = [];
  for (let i = 0; i < FRAMES; i += 1) {
    window.tickClock((LOOP * 500) / FRAMES);
    window.tickClock((LOOP * 500) / FRAMES);
    full.fillStyle = GROUND;
    full.fillRect(0, 0, ...CARD);
    full.drawImage(scene, x, y, width, height);
    for (const shade of shades) {
      full.fillStyle = shade;
      full.fillRect(0, 0, ...CARD);
    }
    small.drawImage(full.canvas, 0, 0, ...LOOP_SIZE);
    frames.push(small.canvas.toDataURL("image/png"));
    await wait(0);
  }
  return frames;
}

window.linkCards = { names: ({ models }) => Object.keys(loopShots(models)), draw };
