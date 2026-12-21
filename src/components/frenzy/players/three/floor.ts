// The marble floor of a duel stage: the game's MARBLE texture in slabs, each with a seam in the
// team colour, solid under the models and faded out at its rim.
import * as THREE from "three";
import { spriteImageUrl } from "@/api/osrsAssets";

const MARBLE = spriteImageUrl(461, 0, "2");
const FADE_SIDE = 128;
const materials = new Map<string, THREE.MeshBasicMaterial>();
let fade: THREE.CanvasTexture | null = null;

function canvasOf(side: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = Object.assign(document.createElement("canvas"), { width: side, height: side });
  const pen = canvas.getContext("2d");
  if (!pen) throw new Error("The browser gave no 2D canvas for the floor");
  return [canvas, pen];
}

function fadeOf(): THREE.CanvasTexture {
  if (fade) return fade;
  const [canvas, pen] = canvasOf(FADE_SIDE);
  const half = FADE_SIDE / 2;
  const glow = pen.createRadialGradient(half, half, 0, half, half, half);
  glow.addColorStop(0.6, "#fff");
  glow.addColorStop(0.85, "#888");
  glow.addColorStop(1, "#000");
  pen.fillStyle = glow;
  pen.fillRect(0, 0, FADE_SIDE, FADE_SIDE);
  fade = new THREE.CanvasTexture(canvas);
  return fade;
}

// Each slab draws its top and left seam only, so two slabs side by side share one seam.
function slabOf(image: HTMLImageElement, team: string): HTMLCanvasElement {
  const side = image.width;
  const [canvas, pen] = canvasOf(side);
  pen.drawImage(image, 0, 0);
  const seam = Math.max(2, Math.round(side / 40));
  pen.fillStyle = team;
  pen.fillRect(0, 0, side, seam);
  pen.fillRect(0, 0, seam, side);
  pen.globalAlpha = 0.35;
  pen.fillRect(0, seam, side, seam);
  pen.fillRect(seam, 0, seam, side);
  return canvas;
}

// One material a team colour, so each team's slab draws and uploads once.
function materialOf(team: string): THREE.MeshBasicMaterial {
  const held = materials.get(team);
  if (held) return held;
  const texture = new THREE.CanvasTexture(document.createElement("canvas"));
  Object.assign(texture, {
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.RepeatWrapping,
    magFilter: THREE.NearestFilter,
    colorSpace: THREE.SRGBColorSpace,
  });
  texture.repeat.set(10, 10);
  new THREE.ImageLoader().load(MARBLE, (image) => {
    texture.image = slabOf(image, team);
    texture.needsUpdate = true;
  });
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    alphaMap: fadeOf(),
    color: 0x9a9a9a,
    transparent: true,
    depthWrite: false,
  });
  materials.set(team, material);
  return material;
}

/** The floor of one stage: about ten slabs across, one slab about the width of a player. */
export function floorOf(team: string, ground: THREE.Vector3, width: number): THREE.Mesh {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), materialOf(team));
  floor.rotation.x = -Math.PI / 2;
  floor.position.copy(ground).setY(0.001);
  floor.scale.setScalar(width * 4);
  floor.renderOrder = -1;
  return floor;
}

/** Free the floor textures and materials with the WebGL context. */
export function dropFloors(): void {
  materials.forEach((m) => {
    m.map?.dispose();
    m.dispose();
  });
  materials.clear();
  fade?.dispose();
  fade = null;
}
