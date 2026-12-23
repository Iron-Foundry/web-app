import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { disposeTree } from "./disposeTree";
import { drawnBox } from "./drawnBox";
import { heatFromBelow } from "./moltenRock";

const SAMPLES = 4;
/** Nothing of a rising figure draws under the lava. */
const SURFACE = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.02)];

/** A model with its feet at 0, measured over its idle animation. */
export interface Figure {
  group: THREE.Group;
  scene: THREE.Object3D;
  mixer: THREE.AnimationMixer | null;
  size: THREE.Vector3;
  /** The height it stands at, once it is fitted. */
  height: number;
}

export interface FigureLoader {
  /** Loads a model. An item model takes a turn that puts it on its feet. */
  load: (url: string, turn?: THREE.Euler) => Promise<Figure>;
  /** Loads the model of a player. A missing or broken model leaves only that player out. */
  loadPlayer: (url: string | null) => Promise<Figure | null>;
  dispose: () => void;
}

function boundsOver(model: THREE.Object3D, mixer: THREE.AnimationMixer | null, seconds: number): THREE.Box3 {
  const box = new THREE.Box3();
  for (let i = 0; i < SAMPLES; i += 1) {
    mixer?.setTime((seconds * i) / SAMPLES);
    model.updateMatrixWorld(true);
    box.union(new THREE.Box3().setFromObject(model, true));
  }
  mixer?.setTime(0);
  return box;
}

/** Loads models for one renderer. The bytes of a model load once, because many players wear the same gear. */
export function figureLoader(renderer: THREE.WebGLRenderer): FigureLoader {
  const files = new THREE.FileLoader().setResponseType("arraybuffer");
  const gltf = new GLTFLoader();
  const target = new THREE.WebGLRenderTarget(128, 128);
  const held = new Map<string, Promise<ArrayBuffer>>();

  const bytesOf = (url: string): Promise<ArrayBuffer> => {
    const known = held.get(url);
    if (known) return known;
    const bytes = files.loadAsync(url) as Promise<ArrayBuffer>;
    held.set(url, bytes);
    bytes.catch(() => held.delete(url));
    return bytes;
  };

  const load = async (url: string, turn?: THREE.Euler): Promise<Figure> => {
    const { scene, animations } = await gltf.parseAsync(await bytesOf(url), "");
    if (turn) scene.setRotationFromEuler(turn);
    const [idle] = animations;
    const mixer = idle ? new THREE.AnimationMixer(scene) : null;
    if (idle) mixer?.clipAction(idle).play();
    const box = drawnBox(renderer, target, scene, boundsOver(scene, mixer, idle?.duration ?? 0));
    const middle = box.getCenter(new THREE.Vector3());
    scene.position.set(-middle.x, -box.min.y, -middle.z);
    const group = new THREE.Group();
    group.add(scene);
    return { group, scene, mixer, size: box.getSize(new THREE.Vector3()), height: 0 };
  };

  return {
    load,
    loadPlayer: async (url) => {
      if (!url) return null;
      try {
        return await load(url);
      } catch (error) {
        console.warn(`The player model ${url} did not load`, error);
        return null;
      }
    },
    dispose: () => {
      held.clear();
      target.dispose();
    },
  };
}

/** Fits a figure in a height and a width, and lights it from below. */
export function fitFigure(figure: Figure, height: number, width: number, rises = false): void {
  const { size, group, scene } = figure;
  const scale = Math.min(height / size.y, width / Math.max(size.x, size.z * 0.55));
  group.scale.setScalar(scale);
  figure.height = size.y * scale;
  scene.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    node.frustumCulled = false;
    for (const material of [node.material].flat() as THREE.Material[]) {
      if (rises) material.clippingPlanes = SURFACE;
      heatFromBelow(material, figure.height * 0.75);
    }
  });
}

export function dropFigure({ group }: { group: THREE.Object3D }): void {
  group.removeFromParent();
  disposeTree(group);
}
