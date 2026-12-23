import type * as THREE from "three";
import { bubbles, embers } from "./floaters";
import { lavaClock } from "./moltenRock";
import { lavaPool } from "./pool";
import { lamp } from "./shapes";

interface PoolPlan {
  radius: number;
  heart: [number, number];
  embers: number;
  bubbles: number;
  /** The light over the pool: its power, how far it reaches and where it is. */
  fire: [number, number, [number, number, number]];
}

export interface LivePool {
  pool: THREE.Mesh;
  embers: THREE.InstancedMesh;
  bubbles: THREE.InstancedMesh;
  fire: THREE.PointLight;
  /** Moves the lava, and the light it throws breathes with it. */
  update: (delta: number, seconds: number) => void;
}

/** A pool of lava with its embers, its bubbles and its light. */
export function livePool(plan: PoolPlan): LivePool {
  const pool = lavaPool(plan.radius, plan.heart);
  const rising = embers(plan.embers);
  const blisters = bubbles(plan.bubbles);
  const [power, reach, at] = plan.fire;
  const fire = lamp("#ff7a1c", power, reach, at);
  return {
    pool: pool.mesh, embers: rising.mesh, bubbles: blisters.mesh, fire,
    update: (delta, seconds) => {
      lavaClock.value += delta;
      pool.flow(delta);
      rising.update();
      blisters.update();
      fire.intensity = power * (1 + 0.1 * Math.sin(seconds * 1.1) + 0.05 * Math.sin(seconds * 2.7));
    },
  };
}
