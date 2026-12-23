import * as THREE from "three";
import { hash } from "@/components/lava/palette";
import { rockMesh, type RockMesh } from "./basalt";
import { FLAT, type Column } from "./pillar";
import { lamp } from "./shapes";
import { overLedge } from "./stream";

const RADIUS = 0.3;
const CELL = 0.51;
const ROWS = [{ back: 0, add: 0 }, { back: 0.42, add: 0.6 }, { back: 0.84, add: 1.15 }];
const FACE = RADIUS * FLAT * 1.015;

/** Low on the left and high on the right, as the steps are. */
const crest = (share: number): number => 1.3 + 0.95 * (share + 1);
/** Both ends break down to the pool, so the cliff ends inside the picture. */
const ending = (share: number): number => 1 - 0.8 * Math.min(1, Math.max(0, (Math.abs(share) - 0.72) / 0.28)) ** 1.3;

interface Fall {
  at: number;
  count: number;
  tall: number;
}

/** The falls between the steps, wider and higher towards Master. A part of the front row is broken off for each. */
function fallsOf(reach: number): Fall[] {
  return [{ share: -0.47, count: 1, tall: 0.75 }, { share: 0, count: 2, tall: 1.25 }, { share: 0.47, count: 2, tall: 1.95 }]
    .map(({ share, count, tall }) => ({ at: Math.round((share * reach) / CELL), count, tall }));
}

/** The wall behind the casket steps: a curved cliff that climbs with the steps, with lava falls and a fire at its foot. */
export function cliff(reach: number, ground: THREE.Color): THREE.Group {
  const across = Math.floor(reach / CELL);
  const bend = (x: number): number => -1.95 + (1.35 * x * x) / (reach * reach);
  const falls = fallsOf(reach);
  const columns = ROWS.flatMap(({ back, add }, row) => Array.from({ length: across * 2 + 1 }, (_, i): Column => {
    const k = i - across;
    const x = (k + (row % 2) * 0.5) * CELL;
    const seed = i + row * 40 + 700;
    const fall = row === 0 ? falls.find(({ at, count }) => k >= at && k < at + count) : undefined;
    if (fall) return { x, z: bend(fall.at * CELL), tall: fall.tall, radius: RADIUS, seed };
    const tall = (crest(x / reach) + add + 0.7 * hash(seed, 42)) * ending(x / reach);
    return { x, z: bend(x) - back - 0.12 * hash(seed, 41), tall, radius: RADIUS, seed, slant: (hash(seed, 43) - 0.5) * 0.6, rough: row === 0 };
  }));
  const group = new THREE.Group();
  group.add(rockMesh(columns, { reach: 1.4, veins: 0.5, top: 3.4 }, ground));
  falls.forEach(({ at, count, tall }, i) => {
    const [x, z] = [(at + (count - 1) / 2) * CELL, bend(at * CELL)];
    group.add(overLedge({ middle: [x, z], angle: Math.PI / 2, from: -0.35, wall: FACE, ledge: tall + 0.01, foot: -0.03, width: count * 0.48, heat: -0.2, seed: i + 21 }));
    group.add(lamp("#ff6a1c", 9 + i * 2, 3.6, [x, tall * 0.55, z + 0.75]));
  });
  return group;
}

/** Broken stumps in the pool at both ends of the steps. */
export function stumps(reach: number, ground: THREE.Color): RockMesh {
  const columns = [-1, 1].flatMap((side) => Array.from({ length: 6 }, (_, i): Column => {
    const seed = i + (side > 0 ? 820 : 840);
    return {
      x: side * (reach - 0.25 - 0.75 * hash(seed, 51)), z: -0.7 + i * 0.3, tall: 0.15 + (side > 0 ? 1.1 : 0.7) * hash(seed, 52) * (1 - i * 0.12),
      radius: 0.2 + 0.1 * hash(seed, 53), seed, slant: (hash(seed, 54) - 0.5) * 0.7, rough: true,
    };
  }));
  return rockMesh(columns, { reach: 0.9, veins: 0.5, top: 1.4 }, ground);
}
