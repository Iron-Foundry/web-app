// Load each player card model once and measure its footprint above the game's ground.
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";

export interface Measured {
  gltf: GLTF;
  box: THREE.Box3;
  contact: THREE.Vector3;
  duration: number;
}

type Axes = [number[], number[], number[]];

const GROUND = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const loader = new GLTFLoader();
const loads = new Map<string, Promise<Measured>>();

function cornersInto(body: THREE.Object3D, axes: Axes): void {
  const point = new THREE.Vector3();
  body.updateMatrixWorld(true);
  body.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const count = node.geometry.attributes.position?.count ?? 0;
    for (let i = 0; i < count; i++) {
      node.getVertexPosition(i, point).applyMatrix4(node.matrixWorld);
      if (point.y < 0) continue;
      axes[0].push(point.x);
      axes[1].push(point.y);
      axes[2].push(point.z);
    }
  });
}

const cut = (values: number[], share: number): number =>
  [...values].sort((a, b) => a - b)[Math.floor((values.length - 1) * share)] ?? 0;

function boxOf(axes: Axes): THREE.Box3 {
  const low = axes.map((a) => cut(a, 0.005)) as [number, number, number];
  const high = axes.map((a) => cut(a, 0.995)) as [number, number, number];
  return new THREE.Box3(new THREE.Vector3(...low), new THREE.Vector3(...high));
}

// Where the model meets the ground: the middle of its corners within a tenth of a unit of
// its lowest point above the ground. Zulrah and the Wardens reach below the ground in the
// game, and only the part above it draws, so a disc sits under that cut.
function contactOf([xs, ys, zs]: Axes): THREE.Vector3 {
  const floor = ys.reduce((low, y) => Math.min(low, y), Infinity) + 0.1;
  let x = 0;
  let z = 0;
  let n = 0;
  ys.forEach((y, i) => {
    if (y > floor) return;
    x += xs[i] ?? 0;
    z += zs[i] ?? 0;
    n++;
  });
  return new THREE.Vector3(n ? x / n : 0, 0, n ? z / n : 0);
}

// The footprint over the whole clip, sampled 12 times as the OSRSClans viewer does
// (model-renderer.ts boundsOver), without the few stray vertices some models carry.
async function measured(url: string): Promise<Measured> {
  const gltf = await loader.loadAsync(url);
  gltf.scene.traverse((node) => {
    if (node instanceof THREE.Mesh) {
      [node.material].flat().forEach((m: THREE.Material) => { m.clippingPlanes = [GROUND]; });
    }
  });
  const body = clone(gltf.scene);
  const mixer = new THREE.AnimationMixer(body);
  gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
  const duration = Math.max(0, ...gltf.animations.map((clip) => clip.duration));
  const axes: Axes = [[], [], []];
  for (let sample = 0; sample <= (duration > 0 ? 12 : 0); sample++) {
    mixer.setTime((duration * sample) / 13);
    cornersInto(body, axes);
  }
  return { gltf, box: boxOf(axes), contact: contactOf(axes), duration };
}

export function modelOf(url: string): Promise<Measured> {
  const held = loads.get(url) ?? measured(url);
  loads.set(url, held);
  return held;
}
