import * as THREE from "three";
import { hash } from "@/components/lava/palette";

const FONT = '"RuneScape Bold"';

/** Resolves when the game font can be drawn on a canvas. */
export async function stageFont(): Promise<void> {
  await document.fonts.load(`bold 76px ${FONT}`);
}

export function lamp(color: string, power: number, reach: number, [x, y, z]: [number, number, number]): THREE.PointLight {
  const light = new THREE.PointLight(color, power, reach, 1.5);
  light.position.set(x, y, z);
  return light;
}

export function sunlight(power: number, [x, y, z]: [number, number, number], color = "#fff1dc"): THREE.DirectionalLight {
  const light = new THREE.DirectionalLight(color, power);
  light.position.set(x, y, z);
  return light;
}

export function sky(above: string, below: string, power: number): THREE.HemisphereLight {
  return new THREE.HemisphereLight(above, below, power);
}

/** A flat round shape with a ragged edge. */
export function patch(radius: number, seed: number, y: number, color: string): THREE.Mesh {
  const sides = 40;
  const points = [0, 0, 0];
  for (let i = 0; i < sides; i += 1) {
    const angle = (i / sides) * Math.PI * 2;
    points.push(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  shape.setIndex(Array.from({ length: sides }, (_, i) => [0, ((i + 1) % sides) + 1, i + 1]).flat());
  const mesh = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
  mesh.position.y = y;
  mesh.rotation.y = hash(seed, 1);
  return mesh;
}

interface Lettering {
  text: string;
  color: string;
  sheet: [number, number];
  size: number;
  at: [number, number];
}

function lettered({ text, color, sheet: [width, height], size, at }: Lettering, plane: [number, number]): THREE.Mesh {
  const sheet = Object.assign(document.createElement("canvas"), { width, height });
  const ctx = sheet.getContext("2d");
  if (!ctx) throw new Error("The browser gave no 2D canvas for the stage text");
  ctx.font = `bold ${size}px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, at[0], at[1], width - 8);
  const map = new THREE.CanvasTexture(sheet);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(...plane), new THREE.MeshBasicMaterial({ map, transparent: true }));
}

/** A short text on the front of a column, in a plane of the given width. */
export function carved(text: string, color: string, width: number): THREE.Mesh {
  return lettered({ text, color, sheet: [384, 96], size: 76, at: [192, 52] }, [width, width / 4]);
}

/** The place 1, 2 or 3 on the front of a podium pillar. */
export function placeMark(place: number, size: number): THREE.Mesh {
  const color = ["#ffd76a", "#ff9a2e", "#ff7a2c"][place - 1] ?? "#ff7a2c";
  return lettered({ text: String(place), color, sheet: [128, 128], size: 112, at: [64, 68] }, [size, size]);
}
