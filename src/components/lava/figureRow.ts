import * as THREE from "three";
import type { Figure } from "@/components/leaderboards/stage/figure";

const [GAP, FACING] = [0.28, 0.32];

export interface FigurePlan {
  url: string;
  alt: string;
  /** The height to draw it at. Without one it keeps its size in the game, so all people match. */
  tall?: number;
  /** A thing without an animation turns slowly. */
  turns?: boolean;
}

export function litScene(): THREE.Scene {
  const scene = new THREE.Scene();
  const [sun, fire] = [new THREE.DirectionalLight(0xffffff, 1.8), new THREE.DirectionalLight(0xff7a24, 0.9)];
  sun.position.set(2, 4, 5);
  fire.position.set(-1, -3, 2);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x404040, 1.6), sun, fire);
  return scene;
}

/** Stands the figures side by side from x = 0, and returns the width they take. */
export function lineUp(figures: { figure: Figure; plan: FigurePlan }[]): number {
  let along = 0;
  for (const { figure: { group, scene, size }, plan } of figures) {
    const scale = plan.tall ? plan.tall / size.y : 1;
    const wide = plan.turns ? Math.hypot(size.x, size.z) : size.x * Math.cos(FACING) + size.z * Math.sin(FACING);
    group.scale.setScalar(scale);
    group.rotation.y = FACING;
    group.position.x = along + (wide * scale) / 2;
    along += wide * scale + GAP;
    scene.traverse((node) => { node.frustumCulled = false; });
  }
  return Math.max(0, along - GAP);
}
