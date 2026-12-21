// One stage of a player card: its models at the game's own scale and origin, standing on the
// game's ground. A duel stands on the marble floor. glTF models face +z
// (osrsclans-frontend src/lib/model-framing.ts).
import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { floorOf } from "./floor";
import { modelOf, type Measured } from "./measure";
import { wispsOf, type StageDrop, type Wisps } from "./wisps";

export const FOV = 30;
export type StageView = "boss" | "duel";
export type StageKind = "head" | "dialog" | "tile" | "compare";

export interface StageModel {
  url: string;
  scale: number;
}

export interface StageSpec {
  models: StageModel[];
  kind: StageKind;
  view: StageView;
  team: string;
  turn: boolean;
  /** The player's drops, which spiral round a duel stage. */
  drops?: StageDrop[];
}

export interface Shape {
  across: number;
  top: number;
  right: number;
}

export interface Part {
  holder: THREE.Group;
  mixer: THREE.AnimationMixer;
  duration: number;
  box: THREE.Box3;
  width: number;
  mid: number;
}

export interface Stage {
  el: HTMLElement;
  spec: StageSpec;
  scene: THREE.Scene;
  parts: Part[];
  box: THREE.Box3;
  ground: THREE.Vector3;
  floor: THREE.Mesh | null;
  drops: Wisps | null;
  view: { yaw: number; pitch: number };
  shape?: Shape;
  frame?: { across: number; top: number };
}

const VIEWS: Record<StageView, { yaw: number; pitch: number }> = {
  boss: { yaw: -0.6, pitch: 0.2 },
  duel: { yaw: -0.15, pitch: 0.12 },
};

function sceneOf(): THREE.Scene {
  const scene = new THREE.Scene();
  const sun = new THREE.DirectionalLight(0xffffff, 1.8);
  sun.position.set(-1, 2, 1.5);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x404040, 1.6), sun);
  return scene;
}

function placed(m: Measured, model: StageModel): Part {
  const body = clone(m.gltf.scene);
  const width = Math.max(m.box.max.x - m.box.min.x, m.box.max.z - m.box.min.z);
  const holder = new THREE.Group().add(body);
  holder.scale.setScalar(model.scale);
  const mixer = new THREE.AnimationMixer(body);
  m.gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
  const mid = ((m.box.min.x + m.box.max.x) / 2) * model.scale;
  return { holder, mixer, duration: m.duration, box: m.box, width: width * model.scale, mid };
}

// Side by side on the ground, the first model's half width apart; a duel turns them to face.
function arranged(parts: Part[], view: StageView): void {
  const gap = (parts[0]?.width ?? 0) * 0.5;
  let x = 0;
  parts.forEach((part, i) => {
    part.holder.position.x = x + part.width / 2 - part.mid;
    x += part.width + gap;
    if (view === "duel") part.holder.rotation.y = i === 0 ? 0.5 : -0.5;
  });
  parts.forEach((part) => {
    part.holder.position.x -= (x - gap) / 2;
    part.holder.updateMatrixWorld(true);
  });
}

export async function stageOf(el: HTMLElement, spec: StageSpec): Promise<Stage> {
  const models = await Promise.all(spec.models.map((m) => modelOf(m.url)));
  const scene = sceneOf();
  const parts = models.map((m, i) => placed(m, spec.models[i] as StageModel));
  arranged(parts, spec.view);
  parts.forEach((p) => scene.add(p.holder));
  const box = new THREE.Box3();
  parts.forEach((p) => box.union(p.box.clone().applyMatrix4(p.holder.matrixWorld)));
  const centre = box.getCenter(new THREE.Vector3());
  const ground = new THREE.Vector3(centre.x, 0, centre.z);
  const floor = spec.view === "duel" ? floorOf(spec.team, ground, box.max.x - box.min.x) : null;
  if (floor) scene.add(floor);
  const view = { ...VIEWS[spec.view] };
  const drops = spec.view === "duel" && spec.drops?.length ? wispsOf(spec.drops, box, ground, view) : null;
  if (drops) scene.add(drops.group);
  return { el, spec, scene, parts, box, ground, floor, drops, view };
}

export const stageKey = (spec: StageSpec): string =>
  `${spec.models.map((m) => `${m.url}@${m.scale}`).join(",")}|${spec.view}`;
