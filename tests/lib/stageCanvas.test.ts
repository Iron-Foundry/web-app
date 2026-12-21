import { describe, expect, test } from "bun:test";
import type * as THREE from "three";
import { placedView, type Gl } from "@/components/frenzy/players/three/gl";

function boxAt(el: HTMLElement, left: number, top: number, width: number, height: number): void {
  el.getBoundingClientRect = () => ({ left, top, width, height, right: left + width, bottom: top + height }) as DOMRect;
  Object.defineProperty(el, "clientWidth", { value: width });
  Object.defineProperty(el, "clientHeight", { value: height });
}

// The site scrolls inside <main>: here the scroller sits 64 px under the header, and the page
// box inside it has scrolled 900 px up and sits 100 px from the left.
function scrolledGl(): { gl: Gl; sizes: number[][] } {
  const scroller = document.createElement("main");
  const host = document.createElement("div");
  boxAt(scroller, 0, 64, 1280, 836);
  boxAt(host, 100, 64 - 900, 1080, 4000);
  const sizes: number[][] = [];
  const renderer = {
    getSize: (v: THREE.Vector2) => v.set(0, 0),
    setSize: (w: number, h: number) => sizes.push([w, h]),
  } as unknown as THREE.WebGLRenderer;
  const canvas = document.createElement("canvas");
  return { gl: { canvas, renderer, host, scroller } as unknown as Gl, sizes };
}

describe("stage canvas", () => {
  // The visible part is 836 px tall, and the canvas draws a quarter of that (209 px) again
  // above and below it.
  test("canvas covers the scrolled box, padded", () => {
    const { gl, sizes } = scrolledGl();
    expect(placedView(gl, null)).toEqual({ left: 0, top: 64 - 209, width: 1280, height: 836 + 418 });
    expect(gl.canvas.style.position).toBe("absolute");
    expect(gl.canvas.style.transform).toBe(`translate(-100px, ${900 - 209}px)`);
    expect(sizes).toEqual([[1280, 836 + 418]]);
  });

  // The dialog's stages copy their drawing into their own boxes, so the shared canvas only
  // draws and never shows over the dialog.
  test("an open dialog hides the canvas", () => {
    const { gl, sizes } = scrolledGl();
    expect(placedView(gl, { width: 511.5, height: 224 })).toEqual({ left: 0, top: 0, width: innerWidth, height: innerHeight });
    expect(gl.canvas.style.visibility).toBe("hidden");
    expect(sizes).toEqual([[512, 224]]);
    placedView(gl, null);
    expect(gl.canvas.style.visibility).toBe("visible");
  });
});
