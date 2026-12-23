import * as THREE from "three";
import { hash } from "@/components/lava/palette";
import { lavaClock } from "./moltenRock";

export interface Floaters {
  mesh: THREE.InstancedMesh;
  update: () => void;
}

type PlaceOne = (place: THREE.Matrix4, i: number) => void;

function floaters(shape: THREE.BufferGeometry, material: THREE.Material, count: number, placeOne: PlaceOne): Floaters {
  const mesh = new THREE.InstancedMesh(shape, material, count);
  mesh.frustumCulled = false;
  const place = new THREE.Matrix4();
  const update = (): void => {
    for (let i = 0; i < count; i += 1) {
      placeOne(place, i);
      mesh.setMatrixAt(i, place);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  update();
  return { mesh, update };
}

/** Lights that rise from the pool, sway and go out. */
export function embers(count: number): Floaters {
  return floaters(new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: "#ff9a2e" }), count, (place, i) => {
    const life = (lavaClock.value / (6 + 5 * hash(i, 82)) + hash(i, 83)) % 1;
    const angle = hash(i, 84) * Math.PI * 2;
    const away = 0.7 + 1.9 * hash(i, 85);
    const sway = 0.16 * Math.sin(lavaClock.value * 0.8 + i * 2.1);
    const size = (0.014 + 0.022 * hash(i, 86)) * Math.max(0, Math.sin(Math.PI * Math.min(1, life * 1.15))) ** 0.6;
    place.makeScale(size, size * 1.5, size).setPosition(Math.cos(angle) * away + sway, life * (1.8 + 1.8 * hash(i, 87)), Math.sin(angle) * away);
  });
}

/** Bubbles that swell on the metal and burst, each at a new place. */
export function bubbles(count: number): Floaters {
  const material = new THREE.MeshStandardMaterial({ color: "#ff8a1c", emissive: "#e6500a", emissiveIntensity: 0.9, flatShading: true, roughness: 0.6 });
  return floaters(new THREE.IcosahedronGeometry(1, 1), material, count, (place, i) => {
    const turn = lavaClock.value / (3.2 + 2.6 * hash(i, 91)) + hash(i, 92);
    const life = turn % 1;
    const round = Math.floor(turn) * 7 + i;
    const angle = hash(round, 93) * Math.PI * 2;
    const away = 1.0 + 0.95 * hash(round, 94);
    const size = life < 0.55 ? (0.06 + 0.07 * hash(round, 95)) * (life / 0.55) ** 0.5 : 0;
    place.makeScale(size, size * 0.8, size).setPosition(Math.cos(angle) * away, -0.03, Math.sin(angle) * away);
  });
}

const SPARKS = 70;
const SPARK_LIFE = 1.5;
const FALL = 7;

export interface SparkBurst {
  mesh: THREE.InstancedMesh;
  update: (delta: number) => void;
  start: (at: [number, number]) => void;
}

/** The sparks a boss throws as it rises. They fall back into the metal and stop. */
export function sparkBurst(): SparkBurst {
  const mesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.045), new THREE.MeshBasicMaterial({ color: "#ffbe3a" }), SPARKS);
  mesh.frustumCulled = false;
  mesh.visible = false;
  let age = SPARK_LIFE;
  let centre: [number, number] = [0, 0];
  const place = new THREE.Matrix4();
  const update = (delta: number): void => {
    mesh.visible = age < SPARK_LIFE;
    if (!mesh.visible) return;
    age += delta;
    for (let i = 0; i < SPARKS; i += 1) {
      const angle = hash(i, 71) * Math.PI * 2;
      const out = 0.5 + 1.9 * hash(i, 72) * Math.min(age, 1);
      const y = (2.2 + 2.6 * hash(i, 73)) * age - (FALL * age * age) / 2;
      const size = y > 0 ? 0.5 + hash(i, 74) : 0;
      place.makeScale(size, size, size).setPosition(centre[0] + Math.cos(angle) * out, y, centre[1] + Math.sin(angle) * out);
      mesh.setMatrixAt(i, place);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  return { mesh, update, start: (at) => { centre = at; age = 0; } };
}
