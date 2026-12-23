import * as THREE from "three";
import { rockMesh, type RockMesh } from "./basalt";
import { glide, type Gliding } from "./glide";
import { ROUGH_CAP_CORNERS } from "./pillar";
import type { Stage } from "./runtime";

const PACE = 3.2;
/** Nothing of a pillar draws under the lava it slides through. */
const SURFACE = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.05)];

function tintCap({ geometry }: RockMesh, color: string): void {
  const tints = geometry.getAttribute("color");
  const { r, g, b } = new THREE.Color(color);
  for (let v = tints.count - ROUGH_CAP_CORNERS; v < tints.count; v += 1) tints.setXYZ(v, r, g, b);
  tints.needsUpdate = true;
}

export interface RisingPillar extends Gliding {
  group: THREE.Group;
  /** What stands on the pillar and moves with it. */
  load: THREE.Group;
  rock: RockMesh;
  goal: number;
  raise: (height: number) => void;
  update: (delta: number) => void;
}

interface PillarPlan {
  x: number;
  z: number;
  /** The height it has when it is up. */
  tall: number;
  /** The height it starts at. */
  from: number;
  radius: number;
  seed: number;
  cap?: string;
  /** A pace for a soft start and stop. */
  soft?: number;
}

/** A basalt pillar that slides up out of the lava and back down. The rock has its full length at all times, and the rest of it is under the lava. */
export function risingPillar({ ground, calm }: Stage, { x, z, tall, from, radius, seed, cap, soft }: PillarPlan): RisingPillar {
  const sunk = { value: 0 };
  const rock = rockMesh([{ x: 0, z: 0, tall, radius, seed, rough: true }], { reach: 0.9, veins: 0.6, top: 2.2, sunk }, ground);
  rock.material.clippingPlanes = SURFACE;
  if (cap) tintCap(rock, cap);
  const [group, load] = [new THREE.Group(), new THREE.Group()];
  group.position.set(x, 0, z);
  group.add(rock, load);
  const place = (height: number): void => {
    pillar.at = height;
    sunk.value = height - tall;
    rock.position.y = height - tall;
    load.position.y = height;
  };
  const pillar: RisingPillar = {
    group, load, rock, at: from, goal: from, speed: 0,
    raise: (height) => {
      pillar.goal = height;
      if (calm) place(height);
    },
    update: (delta) => {
      if (pillar.at === pillar.goal && pillar.speed === 0) return;
      if (soft) {
        place(glide(pillar, pillar.goal, soft, delta));
        return;
      }
      const next = pillar.at + (pillar.goal - pillar.at) * Math.min(1, delta * PACE);
      place(Math.abs(pillar.goal - next) < 0.004 ? pillar.goal : next);
    },
  };
  place(from);
  return pillar;
}
