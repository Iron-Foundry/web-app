import * as THREE from "three";

/** Frees the geometry, the materials and the images of everything under `root`. */
export function disposeTree(root: THREE.Object3D): void {
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    node.geometry.dispose();
    for (const material of [node.material].flat() as THREE.MeshBasicMaterial[]) {
      material.map?.dispose();
      material.dispose();
    }
  });
}
