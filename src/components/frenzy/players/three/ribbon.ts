// The wisp ribbon of a drop: a strip along a path that faces the camera, `width` wide at its
// head and 0 at its tail, faded towards the tail. Drawn additive, so it glows over the wall.
import * as THREE from "three";

export const POINTS = 40;

/** An empty ribbon of POINTS points in `colour`. */
export function ribbonOf(colour: number): THREE.Mesh {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(POINTS * 2 * 3), 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(new Float32Array(POINTS * 2 * 4), 4));
  const index: number[] = [];
  for (let k = 0; k < POINTS - 1; k++) index.push(2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 1, 2 * k + 3, 2 * k + 2);
  geometry.setIndex(index);
  const material = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.userData.colour = new THREE.Color(colour);
  return mesh;
}

/** Lay the ribbon along `points`, head first, across `from` (the view direction). */
export function shaped(ribbon: THREE.Mesh, points: THREE.Vector3[], from: THREE.Vector3, width: number, alpha: number): void {
  const position = ribbon.geometry.getAttribute("position") as THREE.BufferAttribute;
  const colour = ribbon.geometry.getAttribute("color") as THREE.BufferAttribute;
  const side = new THREE.Vector3();
  const along = new THREE.Vector3();
  const { r, g, b } = ribbon.userData.colour as THREE.Color;
  const last = points.length - 1;
  points.forEach((p, k) => {
    along.subVectors(points[Math.max(0, k - 1)] as THREE.Vector3, points[Math.min(last, k + 1)] as THREE.Vector3);
    side.crossVectors(along, from).normalize().multiplyScalar((width * (1 - k / last)) / 2);
    position.setXYZ(2 * k, p.x + side.x, p.y + side.y, p.z + side.z);
    position.setXYZ(2 * k + 1, p.x - side.x, p.y - side.y, p.z - side.z);
    const fade = alpha * (1 - k / last) ** 1.3;
    colour.setXYZW(2 * k, r, g, b, fade);
    colour.setXYZW(2 * k + 1, r, g, b, fade);
  });
  position.needsUpdate = true;
  colour.needsUpdate = true;
}
