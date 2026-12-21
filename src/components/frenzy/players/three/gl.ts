// The one WebGL canvas of the players page; clicks pass through it. The browser scrolls before the
// next frame draws, so a canvas that stays still while the page scrolls lags its boxes. The canvas
// sits in the page's [data-stage-host] box and, at each draw, moves over the visible part of the
// box that scrolls, as three.js's webgl_multiple_elements example does: a drawn frame then scrolls
// with its boxes. The site scrolls inside <main> (RootLayout), not the window.
import * as THREE from "three";
import { FOV } from "./stage";

export interface Gl {
  canvas: HTMLCanvasElement;
  renderer: THREE.WebGLRenderer;
  camera: THREE.PerspectiveCamera;
  clock: THREE.Clock;
  host: HTMLElement;
  scroller: HTMLElement;
}

/** The part of the window the canvas covers, in window coordinates. */
export interface View {
  left: number;
  top: number;
  width: number;
  height: number;
}

let gl: Gl | null = null;

export function currentGl(): Gl | null {
  return gl;
}

function scrollerOf(el: HTMLElement): HTMLElement {
  for (let node = el.parentElement; node; node = node.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(node).overflowY)) return node;
  }
  return document.documentElement;
}

/** The canvas, made on the first call inside the page box that holds `el`. */
export function glOf(el: HTMLElement): Gl {
  if (gl) return gl;
  const host = el.closest<HTMLElement>("[data-stage-host]");
  if (!host) throw new Error("A player stage sits outside a [data-stage-host] box");
  const canvas = Object.assign(document.createElement("canvas"), { ariaHidden: "true" });
  canvas.style.cssText = "position:absolute;top:0;left:0;pointer-events:none;z-index:10";
  host.append(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.setClearColor(0x000000, 0);
  renderer.setScissorTest(true);
  renderer.localClippingEnabled = true;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.01, 1000);
  gl = { canvas, renderer, camera, clock: new THREE.Clock(), host, scroller: scrollerOf(host) };
  return gl;
}

function scrollerView(scroller: HTMLElement): View {
  if (scroller === document.documentElement) {
    return { left: 0, top: 0, width: scroller.clientWidth, height: innerHeight };
  }
  const box = scroller.getBoundingClientRect();
  return { left: box.left + scroller.clientLeft, top: box.top + scroller.clientTop,
    width: scroller.clientWidth, height: scroller.clientHeight };
}

/**
 * Put the canvas over the visible part of the scrolling box, or over the whole window while a
 * dialog is open: the dialog sits outside that box, and a fixed canvas escapes its clip.
 */
export function placedView({ canvas, renderer, host, scroller }: Gl, dialog: boolean): View {
  const view = dialog ? { left: 0, top: 0, width: innerWidth, height: innerHeight } : scrollerView(scroller);
  const size = renderer.getSize(new THREE.Vector2());
  if (size.x !== view.width || size.y !== view.height) renderer.setSize(view.width, view.height);
  if (dialog) {
    Object.assign(canvas.style, { position: "fixed", transform: "none", zIndex: "55" });
  } else {
    const box = host.getBoundingClientRect();
    const shift = `translate(${view.left - box.left}px, ${view.top - box.top}px)`;
    Object.assign(canvas.style, { position: "absolute", transform: shift, zIndex: "10" });
  }
  return view;
}

/** Free the WebGL context and take the canvas off the page. */
export function dropGl(): void {
  gl?.renderer.dispose();
  gl?.renderer.forceContextLoss();
  gl?.canvas.remove();
  gl = null;
}
