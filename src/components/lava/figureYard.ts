import * as THREE from "three";
import { disposeTree } from "@/components/leaderboards/stage/disposeTree";
import { figureLoader, type Figure } from "@/components/leaderboards/stage/figure";
import { wantsReducedMotion } from "@/lib/reducedMotion";
import { lineUp, litScene, type FigurePlan } from "./figureRow";

/** The height of a row in the units of the game models. A person is about 1.6 tall. */
const ROW_UNITS = 2.3;
const [BELOW, TILT] = [0.16, 0.14];
const FRAME_MS = 32;
const TURN_SPEED = 0.45;

interface Row {
  canvas: HTMLCanvasElement;
  scene: THREE.Scene;
  camera: THREE.OrthographicCamera;
  figures: { figure: Figure; turns: boolean }[];
  units: number;
  isSeen: boolean;
}

/** One WebGL renderer for all rows of a page. It draws each row it can see, and copies it to the canvas of the row. */
export class FigureYard {
  private readonly renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  private readonly loader = figureLoader(this.renderer);
  private readonly rows = new Map<Element, Row>();
  private readonly isCalm = wantsReducedMotion();
  private readonly ended = new AbortController();
  private readonly size = new THREE.Vector2(1, 1);
  private isRunning = false;
  private last = 0;

  private readonly seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const row = this.rows.get(target);
      if (row) row.isSeen = isIntersecting;
    }
    this.run();
  });

  private readonly resized = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const row = this.rows.get(target);
      if (row) this.draw(row);
    }
  });

  constructor() {
    this.renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    this.renderer.setScissorTest(true);
    document.addEventListener("visibilitychange", () => this.run(), { signal: this.ended.signal });
  }

  /** Loads the figures of a row. A model that fails leaves only itself out. */
  async add(canvas: HTMLCanvasElement, plans: FigurePlan[]): Promise<void> {
    const loaded = await Promise.all(plans.map(async (plan) => {
      try {
        return { plan, figure: await this.loader.load(plan.url) };
      } catch (error) {
        console.warn(`The model of ${plan.alt} did not load`, error);
        return null;
      }
    }));
    const figures = loaded.filter((one) => one !== null);
    if (this.ended.signal.aborted) return figures.forEach(({ figure }) => disposeTree(figure.group));
    const camera = new THREE.OrthographicCamera(0, 1, 1, 0, 0.1, 60);
    camera.position.set(0, 25 * Math.sin(TILT), 25 * Math.cos(TILT));
    camera.rotation.x = -TILT;
    const row: Row = { canvas, scene: litScene(), camera, units: lineUp(figures), isSeen: false, figures: figures.map(({ figure, plan }) => ({ figure, turns: plan.turns ?? false })) };
    row.figures.forEach(({ figure }, i) => { row.scene.add(figure.group); figure.mixer?.setTime(i * 0.7); });
    canvas.style.aspectRatio = `${row.units} / ${ROW_UNITS}`;
    this.rows.set(canvas, row);
    this.resized.observe(canvas);
    this.seen.observe(canvas);
  }

  dispose(): void {
    this.ended.abort();
    this.seen.disconnect();
    this.resized.disconnect();
    this.rows.forEach(({ scene }) => disposeTree(scene));
    this.loader.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  private run(): void {
    if (this.isRunning || this.isCalm || this.ended.signal.aborted) return;
    this.isRunning = true;
    this.last = performance.now();
    requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number): void => {
    const seen = [...this.rows.values()].filter((row) => row.isSeen);
    if (!seen.length || document.hidden || this.ended.signal.aborted) { this.isRunning = false; return; }
    requestAnimationFrame(this.tick);
    if (now - this.last < FRAME_MS) return;
    const delta = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    for (const row of seen) {
      for (const { figure, turns } of row.figures) {
        figure.mixer?.update(delta);
        if (turns) figure.group.rotation.y += delta * TURN_SPEED;
      }
      this.draw(row);
    }
  };

  private draw({ canvas, scene, camera, units }: Row): void {
    const [width, height] = [canvas.clientWidth, canvas.clientHeight];
    if (!width || !height) return;
    if (width > this.size.x || height > this.size.y) {
      this.size.set(Math.max(width, this.size.x), Math.max(height, this.size.y));
      this.renderer.setSize(this.size.x, this.size.y, false);
    }
    const perUnit = Math.min(height / ROW_UNITS, width / units);
    camera.right = width / perUnit;
    camera.bottom = -BELOW;
    camera.top = height / perUnit - BELOW;
    camera.updateProjectionMatrix();
    this.renderer.setViewport(0, 0, width, height);
    this.renderer.setScissor(0, 0, width, height);
    this.renderer.render(scene, camera);
    const ratio = this.renderer.getPixelRatio();
    const [wide, high] = [Math.floor(width * ratio), Math.floor(height * ratio)];
    if (canvas.width !== wide || canvas.height !== high) Object.assign(canvas, { width: wide, height: high });
    const context = canvas.getContext("2d");
    if (!context) throw new Error("The browser gave no 2D canvas for the figures");
    context.clearRect(0, 0, wide, high);
    context.drawImage(this.renderer.domElement, 0, this.renderer.domElement.height - high, wide, high, 0, 0, wide, high);
  }
}

/** A yard, or null in a browser without WebGL. */
export function openFigureYard(): FigureYard | null {
  try {
    return new FigureYard();
  } catch (error) {
    console.warn("This browser draws no 3D figures", error);
    return null;
  }
}
