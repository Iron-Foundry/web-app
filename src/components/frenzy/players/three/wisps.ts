// A player's drops spiral up round the duel (bench round 10, W3 Spiral), each with a thin wisp:
// a ribbon along the drop's own path back in time, so it needs no history. A dark backing under
// each item keeps it readable over the wall. The constants are the bench's.
import * as THREE from "three";
import { climbFade, priceColour, rarityOf, smallItemImage } from "@/lib/frenzyDropTrail";
import { POINTS, ribbonOf, shaped } from "./ribbon";

export interface StageDrop {
  iconUrl: string;
  dropDenom: number | null;
  price: number | null;
}

export interface Wisps {
  group: THREE.Group;
  move: (t: number) => void;
}

interface Place { g: THREE.Vector3; w: number; h: number }
interface Wisp { item: THREE.Sprite; back: THREE.Sprite; core: THREE.Mesh; haze: THREE.Mesh; rarity: number }

const TAU = 2 * Math.PI;
const SPIRAL_SECONDS = 18;
const SPAN = [0.45, 1.3] as const;
const textures = new Map<string, THREE.Texture>();
let backing: THREE.CanvasTexture | null = null;

const frac = (v: number): number => v - Math.floor(v);
const riseOf = (i: number, n: number, t: number): number => frac(t / SPIRAL_SECONDS + i / n);

function spiral({ g, w, h }: Place, i: number, n: number, t: number): THREE.Vector3 {
  const rise = riseOf(i, n, t);
  const a = TAU * (rise * 2.2 + i * 0.37);
  const r = w * (1.17 - 0.37 * rise);
  return new THREE.Vector3(g.x + Math.cos(a) * r, h * 1.1 * rise, g.z + Math.sin(a) * r * 0.75);
}

function backingTexture(): THREE.CanvasTexture {
  if (backing) return backing;
  const canvas = Object.assign(document.createElement("canvas"), { width: 64, height: 64 });
  const pen = canvas.getContext("2d");
  if (!pen) throw new Error("The browser gave no 2D canvas for the drop backing");
  const fade = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, "rgba(8,10,14,0.85)");
  fade.addColorStop(0.55, "rgba(8,10,14,0.6)");
  fade.addColorStop(1, "rgba(8,10,14,0)");
  pen.fillStyle = fade;
  pen.fillRect(0, 0, 64, 64);
  backing = new THREE.CanvasTexture(canvas);
  return backing;
}

function itemTexture(url: string): THREE.Texture {
  const held = textures.get(url);
  if (held) return held;
  const texture = new THREE.TextureLoader().load(smallItemImage(url));
  Object.assign(texture, { magFilter: THREE.NearestFilter, colorSpace: THREE.SRGBColorSpace });
  textures.set(url, texture);
  return texture;
}

function sprite(map: THREE.Texture, order: number): THREE.Sprite {
  const out = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
  out.renderOrder = order;
  return out;
}

function wispOf(drop: StageDrop, size: number): Wisp {
  const item = sprite(itemTexture(drop.iconUrl), 3);
  item.scale.set(size, (size * 32) / 36, 1);
  const back = sprite(backingTexture(), 2);
  back.scale.setScalar(size * 1.45);
  const colour = priceColour(drop.price);
  const core = ribbonOf(colour);
  const haze = ribbonOf(colour);
  core.renderOrder = haze.renderOrder = 1;
  return { item, back, core, haze, rarity: rarityOf(drop.dropDenom) };
}

// A sample from before the drop started again at the floor sits above it: the trail stops at
// the last sample under the drop.
function trailOf(place: Place, i: number, n: number, t: number, span: number, head: THREE.Vector3): THREE.Vector3[] {
  const points: THREE.Vector3[] = [];
  for (let k = 0; k < POINTS; k++) {
    const p = spiral(place, i, n, t - (span * k) / (POINTS - 1));
    const previous = points[points.length - 1];
    const wrapped = p.y > head.y || (previous !== undefined && previous.y < p.y);
    points.push(wrapped && previous ? previous : p);
  }
  return points;
}

/** The drops of one duel stage, and the call that moves them to time t in seconds. */
export function wispsOf(drops: StageDrop[], box: THREE.Box3, ground: THREE.Vector3, view: { yaw: number; pitch: number }): Wisps {
  const place: Place = { g: ground, w: box.max.x - box.min.x, h: box.max.y };
  const size = place.h * 0.3;
  const group = new THREE.Group();
  const wisps = drops.map((d) => wispOf(d, size));
  wisps.forEach((w) => group.add(w.haze, w.core, w.back, w.item));
  const thin = size * 0.07;
  const move = (t: number): void => {
    const { yaw, pitch } = view;
    const from = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    wisps.forEach((wisp, i) => {
      const head = spiral(place, i, wisps.length, t);
      const seen = climbFade(riseOf(i, wisps.length, t));
      const points = trailOf(place, i, wisps.length, t, SPAN[0] + (SPAN[1] - SPAN[0]) * wisp.rarity, head);
      wisp.item.position.copy(head);
      wisp.back.position.copy(head);
      wisp.item.material.opacity = seen;
      wisp.back.material.opacity = seen;
      shaped(wisp.core, points, from, thin, 0.95 * seen);
      shaped(wisp.haze, points, from, thin * 5, 0.22 * seen);
    });
  };
  move(0);
  return { group, move };
}

/** Free the drop textures with the WebGL context. */
export function dropWisps(): void {
  textures.forEach((t) => t.dispose());
  textures.clear();
  backing?.dispose();
  backing = null;
}
