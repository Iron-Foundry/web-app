import * as THREE from "three";
import { hash, pickColor } from "@/components/lava/palette";

const AROUND = 24;
export const FLAT = Math.cos(Math.PI / 6);
export const CAP_THICK = 0.12;
const CAP_RADIUS = 0.7;
const CHIP = 0.035;

export const ROOT = -0.62;
export const FADE_FROM = 0.02;
export const ROCK = ["#36231c", "#44291f", "#2a1915", "#3b2a25"];
const CAP = "#7a5040";

/** One six-sided column: its place, its height, and how its top leans. */
export interface Column {
  x: number;
  z: number;
  tall: number;
  radius: number;
  seed: number;
  slant?: number;
  turn?: number;
  /** Chips and ledges broken out of its sides. */
  rough?: boolean;
}

/** The colour of the rock of a column and of its top. */
export function rockColors(seed: number): { rock: THREE.Color; cap: THREE.Color } {
  const rock = new THREE.Color(pickColor(ROCK, hash(seed, 6)));
  return { rock, cap: new THREE.Color(CAP).lerp(rock, 0.35 * hash(seed, 7)) };
}

/** How far the side of a six-sided column is from its middle, with a flat side to the front. */
function sideAt(angle: number, radius: number): number {
  const turn = ((((angle - Math.PI / 6) % (Math.PI / 3)) + Math.PI / 2) % (Math.PI / 3)) - Math.PI / 6;
  return (radius * FLAT) / Math.cos(turn);
}

type Corner = [number, number, number];

/** The places of the corners of a rough column. Chips go in only, so a stream can lie on the side. */
function roughCorners({ x, z, radius, seed, slant = 0 }: Column, levels: number[]): (i: number, j: number) => Corner {
  const last = levels.length - 1;
  return (i, j) => {
    const at = i % AROUND;
    const angle = (at / AROUND) * Math.PI * 2;
    const slab = hash(Math.floor(at / 4) * 31 + Math.floor(j / 2) * 7, seed + 300) > 0.62 ? 0.5 : 0;
    const chip = CHIP * Math.min(1, slab + 0.75 * hash(at * 17 + j * 5, seed + 301));
    const away = sideAt(angle, radius) - (j === 0 ? 0 : chip);
    const shift = j > 1 && j < last ? 0.05 * (hash(at + j * 41, seed + 302) - 0.5) : 0;
    const px = Math.cos(angle) * away;
    return [x + px, levels[j]! + shift + (j === last ? slant * px : 0), z + Math.sin(angle) * away];
  };
}

/** A column with chips and ledges broken out of its sides. Its last triangles are its top. */
export function roughColumn(column: Column, ground: THREE.Color): THREE.BufferGeometry {
  const { x, z, tall, seed } = column;
  const rows = Math.max(3, Math.round(tall / 0.17));
  const levels = [ROOT, FADE_FROM, ...Array.from({ length: rows }, (_, i) => FADE_FROM + ((tall - FADE_FROM) * (i + 1)) / rows)];
  const last = levels.length - 1;
  const corner = roughCorners(column, levels);
  const { rock, cap } = rockColors(seed);
  const [places, colors]: [number[], number[]] = [[], []];
  const add = (points: Corner[], tints: THREE.Color[]): void => {
    points.forEach((p) => places.push(...p));
    tints.forEach((c) => colors.push(c.r, c.g, c.b));
  };
  for (let j = 0; j < last; j += 1) {
    for (let i = 0; i < AROUND; i += 1) {
      const high = rock.clone().multiplyScalar(0.78 + 0.5 * hash(i * 13 + j * 7, seed + 303));
      const low = j === 0 ? ground : high;
      add([corner(i, j), corner(i, j + 1), corner(i + 1, j + 1)], [low, high, high]);
      add([corner(i, j), corner(i + 1, j + 1), corner(i + 1, j)], [low, high, low]);
    }
  }
  for (let i = 0; i < AROUND; i += 1) add([[x, tall, z], corner(i + 1, last), corner(i, last)], [cap, cap, cap]);
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.Float32BufferAttribute(places, 3));
  shape.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  shape.computeVertexNormals();
  return shape;
}

/** The number of top corners a rough column ends with. */
export const ROUGH_CAP_CORNERS = AROUND * 3;

function capOutline(angle: number, wide: number, seed: number): THREE.Vector2[] {
  const outline: THREE.Vector2[] = [];
  for (let side = 0; side < 6; side += 1) {
    const middle = (side + 0.5) * (Math.PI / 3);
    const [out, down] = [Math.cos(middle), Math.sin(middle)];
    const along = (share: number, inward: number): void => {
      const far = CAP_RADIUS * FLAT - inward;
      outline.push(new THREE.Vector2(out * far - down * share, -(down * far + out * share)));
    };
    along(-CAP_RADIUS / 2, 0);
    if (Math.abs(middle - angle) < 0.01) {
      const notch: [number, number][] = [[-wide / 2, 0.01], [-wide / 2 + 0.03, 0.14], [-wide / 2 + 0.07, 0.27], [wide / 2 - 0.05, 0.25], [wide / 2 - 0.02, 0.12], [wide / 2, 0]];
      notch.forEach(([share, inward]) => along(share, inward));
    } else {
      [-0.55, -0.2, 0.15, 0.6].forEach((share, k) => along((share * CAP_RADIUS) / 2, 0.045 * hash(side * 9 + k, seed + 310)));
    }
  }
  return outline;
}

/** The slab on a pillar: a chipped outline, and a notch as wide as the stream in the side at an angle. */
export function notchedCap({ x, z, tall }: { x: number; z: number; tall: number }, angle: number, wide: number, seed: number): THREE.Mesh {
  const shape = new THREE.ExtrudeGeometry(new THREE.Shape(capOutline(angle, wide, seed)), { depth: CAP_THICK - 0.02, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 1 });
  shape.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ color: "#7d513d", flatShading: true, roughness: 1 }));
  mesh.position.set(x, tall - CAP_THICK + 0.01, z);
  return mesh;
}
