import * as THREE from "three";
import { hash } from "@/components/lava/palette";
import { rimColumns, rimSpills, rockMesh, type RockMesh } from "./basalt";
import { CAP_THICK, FLAT, notchedCap, type Column } from "./pillar";
import type { Stage, View } from "./runtime";
import { livePool } from "./scenery";
import { lamp, patch, placeMark, sky, sunlight } from "./shapes";
import { overLedge } from "./stream";

export interface PodiumPlace {
  x: number;
  z: number;
  tall: number;
  place: number;
}

/** The three pillars of the podium. */
export const PODIUM: PodiumPlace[] = [
  { x: -2.05, z: 0.55, tall: 2.2, place: 1 },
  { x: 2.1, z: 0.35, tall: 1.6, place: 2 },
  { x: 1.45, z: 1.75, tall: 0.75, place: 3 },
];
export const ARENA_VIEW: View = { look: 1.7, tilt: 0.2, half: [3.62, 3.06], fog: [0.9, 7.5] };

const PILLAR = 0.64;
const CLIFF_FRONT = -3;
const CLIFF_RADIUS = 0.27;
/** Where columns in the front row of the cliff are broken off, so the metal behind them runs out. */
const CLIFF_NOTCHES = [{ from: 4, count: 2, tall: 1.15 }, { from: 9, count: 2, tall: 0.95 }, { from: 7, count: 1, tall: 0.5 }];

/** A pillar grows out of lower columns that lean on its back and its sides. */
function pillarColumns({ x, z, tall }: PodiumPlace, seed: number): Column[] {
  const outward = Math.atan2(z + 0.6, x);
  const around = Array.from({ length: 7 }, (_, k): Column => {
    const angle = outward + (k - 3) * 0.62;
    const away = 0.62 + 0.3 * hash(seed + k, 21) + (k % 2) * 0.3;
    return {
      x: x + Math.cos(angle) * away, z: z + Math.sin(angle) * away * 0.7 - 0.25, tall: tall * (0.2 + 0.5 * hash(seed + k, 22)),
      radius: 0.24 + 0.1 * hash(seed + k, 23), seed: seed + k, slant: (hash(seed + k, 24) - 0.5) * 0.7, rough: true,
    };
  }).filter((column) => Math.hypot(column.x - x, column.z - z) > 0.45 && column.z < z + 0.35 && Math.hypot(column.x, column.z) < 2.8);
  return [{ x, z, tall: tall - CAP_THICK + 0.005, radius: PILLAR, seed, rough: true }, ...around];
}

/** The cliff is high at its sides and low in the middle, so the head of the boss stands before the dark. */
function cliffColumns(): Column[] {
  const rows = [{ z: CLIFF_FRONT, add: 0.3 }, { z: -3.4, add: 0.7 }, { z: -3.8, add: 1.15 }];
  return rows.flatMap(({ z, add }, row) => Array.from({ length: 15 }, (_, i): Column => {
    const x = (i - 7) * 0.47 + (row % 2) * 0.23;
    const side = Math.min(1, Math.abs(x) / 2.7);
    const end = Math.abs(x) > 2.9 ? 0.62 : 1;
    const notch = row === 0 ? CLIFF_NOTCHES.find(({ from, count }) => i >= from && i < from + count) : undefined;
    if (notch) return { x, z: CLIFF_FRONT, tall: notch.tall, radius: CLIFF_RADIUS, seed: i + 200 };
    return {
      x, z: z + 0.12 * hash(i, 41 + row), tall: (0.35 + add + 2.5 * side ** 1.4 + 0.75 * hash(i + row * 20, 42)) * end,
      radius: CLIFF_RADIUS, seed: i + row * 20 + 200, slant: (hash(i, 43 + row) - 0.5) * 0.6,
    };
  }));
}

const cliffFalls = (): THREE.Mesh[] => CLIFF_NOTCHES.map(({ from, count, tall }, i) => overLedge({
  middle: [(from + (count - 1) / 2 - 7) * 0.47, CLIFF_FRONT], angle: Math.PI / 2, from: -0.35, wall: CLIFF_RADIUS * FLAT * 1.015,
  ledge: tall + 0.01, foot: -0.03, width: count * 0.44, heat: -0.6, seed: i + 1,
}));

const sideToPool = ({ x }: PodiumPlace): number => (x < 0 ? Math.PI / 6 : (Math.PI * 5) / 6);
/** First place has the widest stream. */
const spillWidth = ({ place }: PodiumPlace): number => [0.5, 0.4, 0.32][place - 1] ?? 0.32;

function pillarTop(pillar: PodiumPlace): THREE.Mesh[] {
  const { x, z, tall, place } = pillar;
  const mark = placeMark(place, 0.56);
  mark.position.set(x, tall - 0.42, z + PILLAR * FLAT + 0.02);
  const spill = overLedge({
    middle: [x, z], angle: sideToPool(pillar), from: 0.3, wall: PILLAR * FLAT,
    ledge: tall - CAP_THICK + 0.015, foot: -0.03, width: spillWidth(pillar), heat: 0, seed: place * 11,
  });
  return [notchedCap(pillar, sideToPool(pillar), spillWidth(pillar), place), mark, spill];
}

/** The columns a low boss stands on. Their tops meet at its feet, at 0. */
export function bossColumns(radius: number, tall: number, ground: THREE.Color): RockMesh {
  const cell = 0.3;
  const columns: Column[] = [];
  for (let row = -6; row <= 6; row += 1) {
    for (let i = -6; i <= 6; i += 1) {
      const x = (i + (row % 2 ? 0.5 : 0)) * cell * Math.sqrt(3);
      const z = row * cell * 1.5;
      const away = Math.hypot(x, z) / radius;
      if (away > 1.12) continue;
      const seed = (row + 6) * 13 + i + 300;
      const low = away > 0.72 ? 0.1 + 0.45 * hash(seed, 61) : 0.02 * hash(seed, 61);
      columns.push({ x, z, tall: tall * (1 - low), radius: cell * 0.985, seed });
    }
  }
  const cluster = rockMesh(columns, { reach: 0.9, veins: 0.45, top: 1.4 }, ground);
  cluster.position.y = -tall;
  return cluster;
}

/** Builds the arena: three pillars round a pool, and a cliff of columns behind it. Returns what moves it. */
export function buildArena({ scene, world, ground }: Stage): (delta: number, seconds: number) => void {
  const live = livePool({ radius: 2.88, heart: [0.05, -0.35], embers: 42, bubbles: 6, fire: [24, 8, [0, 0.6, 1.7]] });
  scene.add(live.fire, lamp("#ff6a1c", 10, 4, [0, 0.8, -2.1]), sunlight(2.7, [-2.5, 6, 7]), sunlight(1.6, [2, 5, -6], "#8fa8dc"), sky("#cfd6e6", "#ff6a1c", 1.4));
  world.add(
    patch(3, 1, -0.06, "#2a120c"), live.pool, live.embers, live.bubbles, ...cliffFalls(), ...rimSpills(), ...PODIUM.flatMap(pillarTop),
    rockMesh(PODIUM.flatMap((pillar, i) => pillarColumns(pillar, i * 12 + 1)), { reach: 1.2, veins: 0.6, top: 2 }, ground),
    rockMesh(cliffColumns(), { reach: 0.9, veins: 0.35, top: 2 }, ground),
    rockMesh(rimColumns(), { reach: 0.01, veins: 0.35, top: 0.6 }, ground),
  );
  return live.update;
}
