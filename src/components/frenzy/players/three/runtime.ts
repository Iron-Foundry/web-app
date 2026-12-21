// Draws every registered stage box of the players page with one shared WebGL canvas, so the
// page stays inside the browser's limit of WebGL contexts. All stages of a duel kind (head,
// dialog, compare) share one camera scale, and that scale grows with the tallest outline. So a
// duel stage builds at once, each model set is measured once, and a duel kind draws only when
// every registered stage of it has its outline: a scale found part way changes as more cards
// load, and the models then jump in size. A boss tile fits its own boss, so it builds as it
// nears the screen and draws as soon as it has its outline.
import { drawDialog, drawPage, largestStage } from "./draws";
import { outlineOf, settledFrame } from "./fit";
import { dropFloors } from "./floor";
import { currentGl, dropGl, glOf, placedView } from "./gl";
import { outlineFor, outlines } from "./outlines";
import { stageKey, stageOf, type Stage, type StageSpec } from "./stage";
import { turning } from "./turning";
import { dropWisps } from "./wisps";

const specs = new Map<HTMLElement, StageSpec>();
const stages = new Map<HTMLElement, Stage>();
const still = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
let looping = false;
let observer: IntersectionObserver | null = null;

function frameOf(stage: Stage): { across: number; top: number } | null {
  if (!stage.shape) return null;
  if (stage.spec.kind === "tile") return stage.shape;
  const keys = [...specs.values()].filter((s) => s.kind === stage.spec.kind).map(stageKey);
  return settledFrame(keys, outlines);
}

function draw(): void {
  const gl = currentGl();
  if (!gl) return;
  const open = document.querySelector('[role="dialog"][data-state="open"]');
  const view = placedView(gl, open ? largestStage(open, stages.values()) : null);
  const frame = { gl, view, delta: gl.clock.getDelta(), moving: !still, frameOf };
  if (open) drawDialog(frame, stages.values(), open);
  else drawPage(frame, stages.values());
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
    // A scroll inside <main> reaches the window only in the capture phase.
    addEventListener("scroll", requestDraw, { passive: true, capture: true });
    addEventListener("resize", requestDraw);
  } else if (!looping) {
    looping = true;
    requestAnimationFrame(tick);
  }
}

async function build(el: HTMLElement, spec: StageSpec): Promise<void> {
  const key = stageKey(spec);
  try {
    const stage = await stageOf(el, spec);
    stage.shape = await outlineFor(key, () => outlineOf(glOf(el).renderer, stage));
    if (spec.turn) {
      turning(stage, requestDraw, () => {
        void outlineOf(glOf(el).renderer, stage).then((shape) => {
          stage.shape = shape;
          requestDraw();
        });
      });
    }
    if (specs.get(el) === spec) stages.set(el, stage);
  } catch (error) {
    el.dataset.failed = String(error);
    void outlineFor(key, () => Promise.resolve(undefined));
  } finally {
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

/** Draw `spec` into `el`: a duel at once, a boss tile from the moment it nears the screen. */
export function registerStage(el: HTMLElement, spec: StageSpec): () => void {
  glOf(el);
  specs.set(el, spec);
  if (spec.kind === "tile") observerOf().observe(el);
  else void build(el, spec);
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
  removeEventListener("scroll", requestDraw, { capture: true });
  removeEventListener("resize", requestDraw);
  dropFloors();
  dropWisps();
  dropGl();
}
