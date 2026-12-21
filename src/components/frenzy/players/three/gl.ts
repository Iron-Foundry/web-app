// The one WebGL canvas of the players page; clicks pass through it. The browser scrolls before the
// next frame draws, so a canvas that stays still while the page scrolls lags its boxes. The canvas
// sits in the page's [data-stage-host] box and, at each draw, moves over the visible part of the
// box that scrolls (three.js manual, "Multiple Canvases Multiple Scenes", Syncing up): a drawn
// frame then scrolls with its boxes. The site scrolls inside <main> (RootLayout), not the window.
// A scroll between two frames moves the canvas edge into view, so the canvas draws PAD of its
// visible height again above and below (github.com/lusionltd/WebGL-Scroll-Sync uses 25%).
import * as THREE from "three";
import { FOV } from "./stage";

const PAD = 0.25;

export interface Gl {
  canvas: HTMLCanvasElement;
  layer: HTMLDivElement;
  renderer: THREE.WebGLRenderer;
  camera: THREE.PerspectiveCamera;
  clock: THREE.Clock;
  host: HTMLElement;
  scroller: HTMLElement;
  overscroll: string;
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
  // The layer clips the padded canvas to the page box: a canvas past the end of the content
  // would lengthen the scroll, and the next draw would move it further. It sets no z-index, so
  // it makes no stacking context and the fixed canvas can rise above an open dialog.
  const layer = document.createElement("div");
  layer.style.cssText = "position:absolute;inset:0;overflow:clip;pointer-events:none";
  const canvas = Object.assign(document.createElement("canvas"), { ariaHidden: "true" });
  canvas.style.cssText = "position:absolute;top:0;left:0;pointer-events:none;z-index:10";
  layer.append(canvas);
  host.append(layer);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.setClearColor(0x000000, 0);
  renderer.setScissorTest(true);
  renderer.localClippingEnabled = true;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.01, 1000);
  const scroller = scrollerOf(host);
  // The rubber band past the ends moves the boxes and the canvas apart (CSS Overscroll Behavior).
  const overscroll = scroller.style.overscrollBehaviorY;
  scroller.style.overscrollBehaviorY = "none";
  gl = { canvas, layer, renderer, camera, clock: new THREE.Clock(), host, scroller, overscroll };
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

function padded(view: View): View {
  const pad = Math.round(view.height * PAD);
  return { ...view, top: view.top - pad, height: view.height + 2 * pad };
}

/**
 * Put the canvas over the visible part of the scrolling box. While a dialog is open the canvas
 * is hidden and as large as the dialog's largest stage (`dialog`): each dialog stage draws on
 * it and copies into its own box. The view is then the window, where the dialog stages show.
 */
export function placedView({ canvas, renderer, host, scroller }: Gl, dialog: { width: number; height: number } | null): View {
  const view = dialog ? { left: 0, top: 0, width: innerWidth, height: innerHeight } : padded(scrollerView(scroller));
  const want = dialog ? { width: Math.ceil(dialog.width), height: Math.ceil(dialog.height) } : view;
  const size = renderer.getSize(new THREE.Vector2());
  if (size.x !== want.width || size.y !== want.height) renderer.setSize(want.width, want.height);
  if (dialog) {
    Object.assign(canvas.style, { position: "fixed", transform: "none", visibility: "hidden" });
  } else {
    const box = host.getBoundingClientRect();
    const shift = `translate(${view.left - box.left}px, ${view.top - box.top}px)`;
    Object.assign(canvas.style, { position: "absolute", transform: shift, visibility: "visible" });
  }
  return view;
}

/** Free the WebGL context and take the canvas off the page. */
export function dropGl(): void {
  if (!gl) return;
  gl.renderer.dispose();
  gl.renderer.forceContextLoss();
  gl.layer.remove();
  gl.scroller.style.overscrollBehaviorY = gl.overscroll;
  gl = null;
}
