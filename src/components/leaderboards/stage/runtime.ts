import * as THREE from "three";
import { wantsReducedMotion } from "@/lib/reducedMotion";
import { disposeTree } from "./disposeTree";

const FOV = 26;
const MOST_DELTA = 0.05;
const TURN = 0.008;

/** How a scene is framed: the height looked at, the tilt, half the width and height that must fit, and where the fog starts and ends. */
export interface View {
  look: number;
  tilt: number;
  half: [number, number];
  fog: [number, number];
  /** The share of the height drawn again below the frame, where the roots of the rock fade out. */
  below?: number;
}

export interface Stage {
  scene: THREE.Scene;
  world: THREE.Group;
  camera: THREE.PerspectiveCamera;
  canvas: HTMLCanvasElement;
  renderer: THREE.WebGLRenderer;
  host: HTMLElement;
  /** The colour of the page behind the canvas. */
  ground: THREE.Color;
  /** Ends the scene's own listeners with the scene. */
  signal: AbortSignal;
  /** Whether the last press turned the scene, so its click picks nothing. */
  moved: boolean;
  calm: boolean;
  update: (delta: number, seconds: number) => void;
  drawn: () => void;
  draw: () => void;
  toScreen: (point: THREE.Vector3) => [number, number];
  dispose: () => void;
}

function pageColor(host: HTMLElement): THREE.Color {
  const page = host.closest(".lava-page") ?? document.body;
  return new THREE.Color(getComputedStyle(page).backgroundColor);
}

function frameCamera({ renderer, camera, scene, host, ground }: Stage, { look, tilt, half, fog, below = 0.13 }: View): void {
  const [width, height] = [host.clientWidth, host.clientHeight];
  if (!width || !height) return;
  renderer.setSize(width, height);
  const shown = height / (1 + below);
  const reach = Math.tan((camera.fov * Math.PI) / 360);
  const away = Math.max(half[1] / reach, half[0] / (reach * (width / shown)));
  scene.fog = new THREE.Fog(ground, away + fog[0], away + fog[1]);
  camera.aspect = width / shown;
  camera.position.set(0, look + away * tilt, away);
  camera.lookAt(0, look, 0);
  camera.setViewOffset(width, shown, 0, 0, width, height);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

/** Turns the world with a sideways drag, and marks a press that turned it. */
function dragToTurn(stage: Stage, isRunning: () => boolean): void {
  const { canvas, world, signal } = stage;
  let from: number | null = null;
  canvas.addEventListener("pointerdown", (event) => {
    from = event.clientX;
    stage.moved = false;
    canvas.setPointerCapture(event.pointerId);
  }, { signal });
  canvas.addEventListener("pointermove", (event) => {
    if (from === null) return;
    if (Math.abs(event.clientX - from) > 2) stage.moved = true;
    world.rotation.y += (event.clientX - from) * TURN;
    from = event.clientX;
    if (!isRunning()) stage.draw();
  }, { signal });
  for (const end of ["pointerup", "pointercancel"]) canvas.addEventListener(end, () => { from = null; }, { signal });
}

/** Runs `stage.update` and draws on each frame while the host is on screen. Reduced motion runs no frames. */
function runOnScreen(stage: Stage): { isRunning: () => boolean; stop: () => void } {
  let [onScreen, running, last] = [false, false, 0];
  const tick = (now: number): void => {
    if (!onScreen || document.hidden || stage.signal.aborted) { running = false; return; }
    const delta = Math.min(MOST_DELTA, (now - last) / 1000);
    last = now;
    stage.update(delta, now / 1000);
    stage.draw();
    requestAnimationFrame(tick);
  };
  const run = (): void => {
    if (running || stage.calm || !onScreen) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(tick);
  };
  const watcher = new IntersectionObserver(([entry]) => { onScreen = entry?.isIntersecting ?? false; run(); });
  watcher.observe(stage.host);
  document.addEventListener("visibilitychange", run, { signal: stage.signal });
  return { isRunning: () => running, stop: () => watcher.disconnect() };
}

/** A canvas in `host` with a camera, drag to turn, and frames only while it is on screen. Throws where the browser has no WebGL. */
export function createStage(host: HTMLElement, viewOf: () => View, label: string): Stage {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.localClippingEnabled = true;
  const canvas = renderer.domElement;
  canvas.className = "stage-canvas";
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", label);
  host.prepend(canvas);
  const ended = new AbortController();
  const [scene, world] = [new THREE.Scene(), new THREE.Group()];
  scene.add(world);
  const stage: Stage = {
    scene, world, canvas, renderer, host, ground: pageColor(host), signal: ended.signal, moved: false, calm: wantsReducedMotion(),
    camera: new THREE.PerspectiveCamera(FOV, 1, 0.1, 80),
    update: () => {},
    drawn: () => {},
    draw: () => {
      if (ended.signal.aborted) return;
      world.updateMatrixWorld(true);
      renderer.render(scene, stage.camera);
      stage.drawn();
    },
    toScreen: (point) => {
      const at = point.clone().applyMatrix4(world.matrixWorld).project(stage.camera);
      return [((at.x + 1) / 2) * canvas.clientWidth, ((1 - at.y) / 2) * canvas.clientHeight];
    },
    dispose: () => {
      ended.abort();
      loop.stop();
      resized.disconnect();
      disposeTree(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      host.replaceChildren();
    },
  };
  const loop = runOnScreen(stage);
  dragToTurn(stage, loop.isRunning);
  const resized = new ResizeObserver(() => { frameCamera(stage, viewOf()); stage.draw(); });
  resized.observe(host);
  frameCamera(stage, viewOf());
  return stage;
}
