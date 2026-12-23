import * as THREE from "three";
import type { Stage } from "./runtime";

/** What of `targets` is under the pointer. The view goes on below the frame, so the point is measured over the whole canvas. */
export function hitUnder({ canvas, camera }: Stage, ray: THREE.Raycaster, event: MouseEvent, targets: THREE.Object3D[]): THREE.Intersection | undefined {
  const box = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2), camera);
  return ray.intersectObjects(targets, true)[0];
}

/** Whether `node` is `root` or stands in it. */
export function isWithin(node: THREE.Object3D, root: THREE.Object3D): boolean {
  for (let at: THREE.Object3D | null = node; at; at = at.parent) if (at === root) return true;
  return false;
}
