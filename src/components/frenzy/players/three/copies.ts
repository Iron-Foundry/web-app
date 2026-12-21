// The stages of an open dialog draw through one renderer and are copied into a 2D canvas inside
// each stage's own box (three.js manual, "Multiple Canvases Multiple Scenes", and the example
// webgl_multiple_canvases_grid). The copy lives in the box, so it scrolls with the dialog's body
// and its scroll clip cuts it. A shared canvas over the window would draw the body's tiles over
// the dialog's head, a frame behind the scroll.
const copies = new WeakMap<HTMLElement, HTMLCanvasElement>();

function copyCanvasOf(el: HTMLElement): HTMLCanvasElement {
  const held = copies.get(el);
  if (held) return held;
  const canvas = Object.assign(document.createElement("canvas"), { ariaHidden: "true" });
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
  el.append(canvas);
  copies.set(el, canvas);
  return canvas;
}

/**
 * Copy the bottom-left `width` x `height` CSS pixels of `source`, where the stage just drew,
 * into the stage box `el`. `ratio` is the renderer's pixel ratio.
 */
export function copyInto(el: HTMLElement, source: HTMLCanvasElement, width: number, height: number, ratio: number): void {
  const canvas = copyCanvasOf(el);
  const w = Math.round(width * ratio);
  const h = Math.round(height * ratio);
  if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
  const pen = canvas.getContext("2d");
  if (!pen) throw new Error("The browser gave no 2D canvas for a dialog stage");
  pen.clearRect(0, 0, w, h);
  pen.drawImage(source, 0, source.height - h, w, h, 0, 0, w, h);
}
