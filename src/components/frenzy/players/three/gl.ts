// The one WebGL canvas of the players page: fixed over the window, clicks pass through it.
import * as THREE from "three";
import { FOV } from "./stage";

export interface Gl {
  canvas: HTMLCanvasElement;
  renderer: THREE.WebGLRenderer;
  camera: THREE.PerspectiveCamera;
  clock: THREE.Clock;
}

let gl: Gl | null = null;

export function currentGl(): Gl | null {
  return gl;
}

export function glOf(): Gl {
  if (gl) return gl;
  const canvas = Object.assign(document.createElement("canvas"), { ariaHidden: "true" });
  canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:10";
  document.body.append(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.setClearColor(0x000000, 0);
  renderer.setScissorTest(true);
  renderer.localClippingEnabled = true;
  gl = { canvas, renderer, camera: new THREE.PerspectiveCamera(FOV, 1, 0.01, 1000), clock: new THREE.Clock() };
  return gl;
}

/** Free the WebGL context and take the canvas off the page. */
export function dropGl(): void {
  gl?.renderer.dispose();
  gl?.renderer.forceContextLoss();
  gl?.canvas.remove();
  gl = null;
}
