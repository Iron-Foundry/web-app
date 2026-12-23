import * as THREE from "three";
import { PLAIN_CAP, PLAIN_CORNERS, rockMesh, type RockMesh } from "./basalt";
import type { PlayerColumn } from "./mountainLayout";

const GOLD = new THREE.Color("#ffe07a");

export interface MountainRock {
  mesh: RockMesh;
  /** Gives each column its shade from 0 to 1, and the pointed one a gold top. */
  paint: (shades: number[], pointed: number) => void;
  /** Which column a hit triangle belongs to. */
  columnOf: (faceIndex: number) => number;
}

/** The columns under the summit as one mesh, each with the colour of its player's rank on top. */
export function mountainRock(columns: PlayerColumn[], caps: string[], ground: THREE.Color): MountainRock {
  const mesh = rockMesh(columns, { reach: 0.7, veins: 0, top: 1 }, ground);
  const tints = mesh.geometry.getAttribute("color");
  const plain = Float32Array.from(tints.array);
  const [capFrom, capTo] = PLAIN_CAP;
  caps.forEach((color, k) => {
    const cap = new THREE.Color(color);
    for (let v = capFrom; v < capTo; v += 1) cap.toArray(plain, (k * PLAIN_CORNERS + v) * 3);
  });
  const paint = (shades: number[], pointed: number): void => {
    for (let k = 0; k < columns.length; k += 1) {
      const shade = shades[k] ?? 1;
      for (let v = 0; v < PLAIN_CORNERS; v += 1) {
        const at = k * PLAIN_CORNERS + v;
        if (k === pointed && v >= capFrom && v < capTo) tints.setXYZ(at, GOLD.r, GOLD.g, GOLD.b);
        else tints.setXYZ(at, plain[at * 3]! * shade, plain[at * 3 + 1]! * shade, plain[at * 3 + 2]! * shade);
      }
    }
    tints.needsUpdate = true;
  };
  return { mesh, paint, columnOf: (faceIndex) => Math.floor((faceIndex * 3) / PLAIN_CORNERS) };
}
