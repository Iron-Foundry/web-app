import * as THREE from "three";

/** A pixel with less than this much cover counts as empty. */
const SOLID = 150;

/** The first and last column and row that hold a solid pixel, or null when none does. */
export function solidEdges(pixels: Uint8Array, side: number): { left: number; right: number; low: number; high: number } | null {
  let [left, right, low, high] = [side, -1, side, -1];
  for (let i = 0; i < side * side; i += 1) {
    if (pixels[i * 4 + 3]! < SOLID) continue;
    const x = i % side;
    const y = Math.floor(i / side);
    left = Math.min(left, x);
    right = Math.max(right, x);
    low = Math.min(low, y);
    high = Math.max(high, y);
  }
  return right < 0 ? null : { left, right, low, high };
}

/** Cuts the box of a model to the pixels it draws from the front, because a model can hold clear faces that draw nothing. */
export function drawnBox(renderer: THREE.WebGLRenderer, target: THREE.WebGLRenderTarget, model: THREE.Object3D, box: THREE.Box3): THREE.Box3 {
  const side = target.width;
  const size = box.getSize(new THREE.Vector3());
  const middle = box.getCenter(new THREE.Vector3());
  const half = Math.max(size.x, size.y) / 2;
  const front = new THREE.OrthographicCamera(-half, half, half, -half, 0.01, size.z * 2 + half * 2);
  front.position.set(middle.x, middle.y, box.max.z + half);
  const alone = new THREE.Scene();
  alone.add(model, new THREE.AmbientLight());
  renderer.setRenderTarget(target);
  renderer.setClearColor(0x000000, 0);
  renderer.clear();
  renderer.render(alone, front);
  const pixels = new Uint8Array(side * side * 4);
  renderer.readRenderTargetPixels(target, 0, 0, side, side, pixels);
  renderer.setRenderTarget(null);
  model.removeFromParent();
  const edges = solidEdges(pixels, side);
  if (!edges) return box;
  const step = (half * 2) / side;
  box.min.set(middle.x - half + edges.left * step, middle.y - half + edges.low * step, box.min.z);
  box.max.set(middle.x - half + (edges.right + 1) * step, middle.y - half + (edges.high + 1) * step, box.max.z);
  return box;
}
