// One camera scale for every stage of a kind (card head, boss tile, dialog, compare), so a
// player is the same size on every card and each boss keeps its game size beside it. A stage
// draws itself over its clip into a small target from its own view: the lit pixels give its
// outline above the ground, and the largest outline of the kind sets the frame. Some
// OSRSClans models carry faces that never show, so the outline comes from pixels.
import * as THREE from "three";
import { FOV, type Shape, type Stage } from "./stage";

const SIDE = 160;
const SAMPLES = 6;
const FILL = 0.9;
const WIDE = SIDE * SAMPLES;
const pixels = new Uint8Array(WIDE * SIDE * 4);
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.001, 1000);
let target: THREE.WebGLRenderTarget | null = null;

function looking(stage: Stage): number {
  const { yaw, pitch } = stage.view;
  const reach = stage.box.getSize(new THREE.Vector3()).length();
  const centre = stage.box.getCenter(new THREE.Vector3());
  const from = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  Object.assign(ortho, { left: -reach, right: reach, top: reach, bottom: -reach, near: reach * 0.01, far: reach * 4 });
  ortho.position.copy(centre).addScaledVector(from, reach * 2);
  ortho.lookAt(centre);
  ortho.updateProjectionMatrix();
  ortho.updateMatrixWorld();
  return reach;
}

// Each sample draws into its own SIDE-wide tile of one target, and one read takes all tiles.
// The read waits on a GPU fence, never stalls the page (WebGLRenderer readRenderTargetPixelsAsync).
// The floor and the drops are no part of the outline: only the models set the frame.
function grounds(stage: Stage): THREE.Object3D[] {
  const all: (THREE.Object3D | null | undefined)[] = [stage.floor, stage.drops?.group];
  return all.filter((o): o is THREE.Object3D => Boolean(o));
}

function drawnSamples(renderer: THREE.WebGLRenderer, stage: Stage, target: THREE.WebGLRenderTarget): void {
  grounds(stage).forEach((o) => { o.visible = false; });
  target.scissorTest = true;
  for (let sample = 0; sample < SAMPLES; sample++) {
    stage.parts.forEach((p) => p.mixer.setTime((p.duration * sample) / SAMPLES));
    target.viewport.set(sample * SIDE, 0, SIDE, SIDE);
    target.scissor.set(sample * SIDE, 0, SIDE, SIDE);
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(stage.scene, ortho);
  }
  renderer.setRenderTarget(null);
  grounds(stage).forEach((o) => { o.visible = true; });
  stage.parts.forEach((p) => p.mixer.setTime(0));
}

async function litBox(renderer: THREE.WebGLRenderer, stage: Stage): Promise<{ x0: number; x1: number; y0: number; y1: number }> {
  target ??= new THREE.WebGLRenderTarget(WIDE, SIDE);
  drawnSamples(renderer, stage, target);
  await renderer.readRenderTargetPixelsAsync(target, 0, 0, WIDE, SIDE, pixels);
  const box = { x0: SIDE, x1: -1, y0: SIDE, y1: -1 };
  for (let y = 0; y < SIDE; y++) {
    for (let x = 0; x < WIDE; x++) {
      if (pixels[(y * WIDE + x) * 4 + 3] === 0) continue;
      const column = x % SIDE;
      box.x0 = Math.min(box.x0, column);
      box.x1 = Math.max(box.x1, column);
      box.y0 = Math.min(box.y0, y);
      box.y1 = Math.max(box.y1, y);
    }
  }
  return box;
}

// One outline at a time: they share the target, the pixels and the camera.
let queue: Promise<unknown> = Promise.resolve();

/** The stage's outline: its width, its height above the ground, and its offset to the right. */
export function outlineOf(renderer: THREE.WebGLRenderer, stage: Stage): Promise<Shape | undefined> {
  const next = queue.then(() => measuredOutline(renderer, stage));
  queue = next.catch(() => undefined);
  return next;
}

async function measuredOutline(renderer: THREE.WebGLRenderer, stage: Stage): Promise<Shape | undefined> {
  const reach = looking(stage);
  const box = await litBox(renderer, stage);
  if (box.x1 < 0) return undefined;
  const unit = (2 * reach) / SIDE;
  const ground = ((stage.ground.clone().project(ortho).y + 1) / 2) * SIDE;
  return {
    across: (box.x1 - box.x0 + 1) * unit,
    top: (box.y1 + 1 - ground) * unit,
    right: ((box.x0 + box.x1 + 1) / 2 - SIDE / 2) * unit,
  };
}

/**
 * The frame of a kind once all its stages have their outline, null before. A stage that has
 * its outline as undefined (its models failed, or nothing drew) does not hold the kind back.
 */
export function settledFrame(keys: string[], outlines: Map<string, Shape | undefined>): { across: number; top: number } | null {
  if (keys.some((k) => !outlines.has(k))) return null;
  return kindFrame(keys.map((k) => outlines.get(k)));
}

/** The frame of a kind: the widest and the tallest outline of all its stages. */
export function kindFrame(shapes: (Shape | undefined)[]): { across: number; top: number } {
  const frame = { across: 0, top: 0 };
  for (const shape of shapes) {
    if (!shape) continue;
    frame.across = Math.max(frame.across, shape.across);
    frame.top = Math.max(frame.top, shape.top);
  }
  return frame;
}

// How far the floor in front of the feet shows below the ground point, with room for
// perspective. A stage with no floor shows none.
function below(stage: Stage, frame: { across: number }): number {
  return stage.floor ? frame.across * 0.5 * Math.sin(stage.view.pitch) * 1.4 : 0;
}

// A floored stage draws its models larger, grown up from the floor line: the camera comes closer
// by the zoom and aims lower by it, so the ground stays where it shows. At 1.25 the tallest
// boss of the head stages ends 3 px under the top edge (bench round 7).
const FLOOR_ZOOM = 1.25;
const zoomOf = (stage: Stage): number => (stage.floor ? FLOOR_ZOOM : 1);

/** Where the camera looks: between the frame top and the near floor edge, at the outline middle. */
export function aimOf(stage: Stage, frame: { across: number; top: number }): THREE.Vector3 {
  const { yaw } = stage.view;
  const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const centre = stage.ground.clone().addScaledVector(right, stage.shape?.right ?? 0);
  return centre.setY((frame.top - below(stage, frame)) / 2 / zoomOf(stage));
}

export function distanceOf(stage: Stage, frame: { across: number; top: number }, aspect: number): number {
  const half = Math.tan((FOV * Math.PI) / 360);
  const tall = frame.top + below(stage, frame);
  const fit = Math.max(tall / 2 / half, frame.across / 2 / (half * aspect)) / FILL + frame.across * 0.25;
  return fit / zoomOf(stage);
}
