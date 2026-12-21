// Draws every registered stage box of the players page with one shared WebGL canvas, so the
// page stays inside the browser's limit of WebGL contexts. A stage builds as it nears the
// screen. The first stage of each model set is measured, and a kind draws once none of its
// stages waits for a measure, so all stages of a kind share one camera scale.
import * as THREE from "three";
import { aimOf, distanceOf, kindFrame, outlineOf } from "./fit";
import { dropFloors } from "./floor";
import { currentGl, dropGl, glOf, type Gl } from "./gl";
import { stageKey, stageOf, type Shape, type Stage, type StageKind, type StageSpec } from "./stage";
import { turning } from "./turning";

const specs = new Map<HTMLElement, StageSpec>();
const stages = new Map<HTMLElement, Stage>();
const outlines = new Map<string, Shape | undefined>();
const measuring = new Map<string, StageKind>();
const still = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
let looping = false;
let observer: IntersectionObserver | null = null;

function frameOf(stage: Stage): { across: number; top: number } | null {
  if (!stage.shape) return null;
  if (stage.spec.kind === "tile") return stage.shape;
  if ([...measuring.values()].includes(stage.spec.kind)) return null;
  const keys = new Set([...specs.values()].filter((s) => s.kind === stage.spec.kind).map(stageKey));
  return kindFrame([...keys].map((k) => outlines.get(k)));
}

function drawOne({ renderer, camera }: Gl, stage: Stage, rect: DOMRect, delta: number): void {
  const frame = frameOf(stage);
  if (!frame || frame.across === 0) return;
  if (!still) stage.parts.forEach((p) => p.mixer.update(delta));
  const { yaw, pitch } = stage.view;
  const aspect = rect.width / rect.height;
  const radius = distanceOf(stage, frame, aspect);
  const centre = aimOf(stage, frame);
  const level = Math.cos(pitch) * radius;
  camera.position.set(centre.x + Math.sin(yaw) * level, centre.y + Math.sin(pitch) * radius, centre.z + Math.cos(yaw) * level);
  Object.assign(camera, { aspect, near: radius / 100, far: radius * 12 });
  camera.updateProjectionMatrix();
  camera.lookAt(centre);
  const y = innerHeight - rect.bottom;
  renderer.setViewport(rect.left, y, rect.width, rect.height);
  renderer.setScissor(rect.left, y, rect.width, rect.height);
  renderer.render(stage.scene, camera);
}

function draw(): void {
  const gl = currentGl();
  if (!gl) return;
  const delta = gl.clock.getDelta();
  const size = gl.renderer.getSize(new THREE.Vector2());
  // The CSS size follows the buffer: 100vh is the tallest mobile viewport, and a canvas that
  // tall stretches every frame drawn at innerHeight.
  // innerWidth counts the scrollbar, and a canvas that wide in the page scrolls it sideways.
  const width = document.documentElement.clientWidth;
  if (size.x !== width || size.y !== innerHeight) gl.renderer.setSize(width, innerHeight);
  gl.canvas.style.transform = `translate(${scrollX}px, ${scrollY}px)`;
  gl.renderer.setScissor(0, 0, width, innerHeight);
  gl.renderer.clear();
  const open = document.querySelector('[role="dialog"][data-state="open"]');
  gl.canvas.style.zIndex = open ? "55" : "10";
  for (const stage of stages.values()) {
    const rect = stage.el.getBoundingClientRect();
    const shown = rect.width > 0 && rect.bottom > 0 && rect.top < innerHeight && (!open || open.contains(stage.el));
    if (shown) drawOne(gl, stage, rect, delta);
  }
}

function tick(): void {
  if (!looping) return;
  draw();
  requestAnimationFrame(tick);
}

/** Draw now; under reduced motion this is the only way a frame draws. */
export function requestDraw(): void {
  if (still) requestAnimationFrame(draw);
}

function startLoop(): void {
  if (still) {
    addEventListener("scroll", requestDraw, { passive: true });
    addEventListener("resize", requestDraw);
  } else if (!looping) {
    looping = true;
    requestAnimationFrame(tick);
  }
}

async function build(el: HTMLElement, spec: StageSpec): Promise<void> {
  const key = stageKey(spec);
  const first = !outlines.has(key) && !measuring.has(key);
  if (first) measuring.set(key, spec.kind);
  try {
    const stage = await stageOf(el, spec);
    if (first) outlines.set(key, outlineOf(glOf().renderer, stage));
    stage.shape = outlines.get(key);
    if (spec.turn) {
      turning(stage, requestDraw, () => {
        stage.shape = outlineOf(glOf().renderer, stage);
        requestDraw();
      });
    }
    if (specs.get(el) === spec) stages.set(el, stage);
  } catch (error) {
    el.dataset.failed = String(error);
  } finally {
    if (first) measuring.delete(key);
    requestDraw();
  }
}

function observerOf(): IntersectionObserver {
  observer ??= new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
    const el = target as HTMLElement;
    const spec = specs.get(el);
    if (!isIntersecting || !spec || stages.has(el)) return;
    observer?.unobserve(el);
    void build(el, spec);
  }), { rootMargin: "400px" });
  return observer;
}

/** Draw `spec` into `el` from the moment it nears the screen; the returned call stops it. */
export function registerStage(el: HTMLElement, spec: StageSpec): () => void {
  glOf();
  specs.set(el, spec);
  observerOf().observe(el);
  startLoop();
  return () => {
    specs.delete(el);
    stages.delete(el);
    observer?.unobserve(el);
    if (specs.size === 0) stopAll();
  };
}

function stopAll(): void {
  looping = false;
  removeEventListener("scroll", requestDraw);
  removeEventListener("resize", requestDraw);
  dropFloors();
  dropGl();
}
