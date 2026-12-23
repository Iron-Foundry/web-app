import * as THREE from "three";
import type { Figure } from "./figure";

interface Formation {
  tall: number;
  spots: [number, number][];
}

const ALONE: Formation = { tall: 1.45, spots: [[0, 0]] };
/** The first spots are the front ones, and the named members take them first. */
const FORMATIONS: Formation[] = [
  ALONE,
  { tall: 1.22, spots: [[-0.27, 0.06], [0.27, 0.06]] },
  { tall: 1.12, spots: [[0, 0.26], [-0.36, -0.14], [0.36, -0.14]] },
  { tall: 1.04, spots: [[-0.21, 0.27], [0.21, 0.27], [-0.42, -0.16], [0.42, -0.16]] },
  { tall: 0.98, spots: [[-0.22, 0.29], [0.22, 0.29], [0, -0.18], [-0.46, -0.16], [0.46, -0.16]] },
];

export function formationOf(count: number): Formation {
  return FORMATIONS[count - 1] ?? ALONE;
}

/** Turns a figure into basalt: a member of the team with no recorded name. */
export function setInStone(figure: Figure): void {
  figure.mixer = null;
  figure.scene.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    for (const material of [node.material].flat() as THREE.Material[]) material.dispose();
    node.material = new THREE.MeshStandardMaterial({ color: "#59392c", flatShading: true, roughness: 1 });
  });
}
