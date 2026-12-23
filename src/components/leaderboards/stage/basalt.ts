import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { hash } from "@/components/lava/palette";
import { meltRock, type Molten } from "./moltenRock";
import { FADE_FROM, FLAT, rockColors, ROOT, roughColumn, type Column } from "./pillar";
import { overLedge } from "./stream";

const SIDE_CORNERS = 72;
const CAP_CORNERS = 18;
/** The corners of one plain column, and where those of its top start and end. */
export const PLAIN_CORNERS = 108;
export const PLAIN_CAP: [number, number] = [SIDE_CORNERS, SIDE_CORNERS + CAP_CORNERS];

/** One column with its colours in its corners, so all columns draw as one mesh. Its root fades into the page. */
function plainColumn({ x, z, tall, radius, seed, slant = 0, turn = 0 }: Column, ground: THREE.Color): THREE.BufferGeometry {
  const shape = new THREE.CylinderGeometry(radius, radius * 1.03, tall - ROOT, 6, 2).toNonIndexed();
  shape.rotateY(Math.PI / 6 + turn);
  const at = shape.getAttribute("position");
  const { rock, cap } = rockColors(seed);
  const colors: number[] = [];
  const middle = (tall - ROOT) / 2;
  for (let i = 0; i < at.count; i += 1) {
    const level = Math.round(at.getY(i) / middle);
    at.setY(i, [ROOT, Math.min(FADE_FROM, tall - 0.05), tall + slant * at.getX(i)][level + 1]!);
    const isCap = i >= PLAIN_CAP[0] && i < PLAIN_CAP[1];
    const color = isCap ? cap : level < 0 ? ground : rock;
    colors.push(color.r, color.g, color.b);
  }
  shape.translate(x, 0, z);
  shape.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  shape.deleteAttribute("uv");
  shape.computeVertexNormals();
  return shape;
}

export type RockMesh = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;

/** Columns as one mesh, in one molten rock material. */
export function rockMesh(columns: Column[], molten: Molten, ground: THREE.Color): RockMesh {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 });
  meltRock(material, molten);
  const shapes = columns.map((column) => (column.rough ? roughColumn(column, ground) : plainColumn(column, ground)));
  const merged = shapes.length ? mergeGeometries(shapes) : emptyRock();
  shapes.forEach((shape) => shape.dispose());
  return new THREE.Mesh(merged, material);
}

function emptyRock(): THREE.BufferGeometry {
  const shape = new THREE.BufferGeometry();
  for (const name of ["position", "normal", "color"]) shape.setAttribute(name, new THREE.Float32BufferAttribute([], 3));
  return shape;
}

/** Where columns of the rim are broken down under the level of the pool: the first column, and how many. */
const RIM_COUNT = 52;
const RIM_NOTCHES = [{ from: 9, count: 3 }, { from: 15, count: 4 }, { from: 21, count: 2 }];
const RIM_WALL = 2.8;
const NOTCH_RADIUS = 0.36;

/** The ring of low columns round the pool of a round stage. */
export function rimColumns(): Column[] {
  return Array.from({ length: RIM_COUNT }, (_, i) => {
    const angle = (i / RIM_COUNT) * Math.PI * 2;
    if (RIM_NOTCHES.some(({ from, count }) => i >= from && i < from + count)) {
      return { x: Math.cos(angle) * RIM_WALL, z: Math.sin(angle) * RIM_WALL, tall: -0.05, radius: NOTCH_RADIUS, seed: i + 60, turn: Math.PI / 2 - angle };
    }
    const front = Math.sin(angle) > 0.15;
    const away = 2.82 + 0.16 * hash(i, 31);
    return { x: Math.cos(angle) * away, z: Math.sin(angle) * away, tall: 0.05 + (front ? 0.2 : 0.55) * hash(i, 16), radius: 0.22 + 0.06 * hash(i, 32), seed: i + 60, slant: (hash(i, 33) - 0.5) * 0.5 };
  });
}

/** The pool runs out through the notches of the rim, and cools as it creeps down the outside. */
export function rimSpills(): THREE.Mesh[] {
  return RIM_NOTCHES.map(({ from, count }, i) => overLedge({
    middle: [0, 0], angle: ((from + (count - 1) / 2) / RIM_COUNT) * Math.PI * 2, from: 2.6, wall: RIM_WALL + NOTCH_RADIUS * FLAT * 1.01,
    ledge: -0.02, foot: ROOT, width: count * 0.32, heat: -0.3, seed: i + 5,
  }));
}
