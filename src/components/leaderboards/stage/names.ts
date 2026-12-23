import type * as THREE from "three";
import type { Stage } from "./runtime";

/** A name over a point of the scene, with its measured size. */
export interface NameTag {
  tag: HTMLElement;
  wide: number;
  high: number;
}

export interface PlacedName extends NameTag {
  over: THREE.Vector3;
}

export function nameTag(host: HTMLElement, text: string): NameTag {
  const tag = document.createElement("span");
  tag.className = "stage-tag font-rs-bold";
  const name = document.createElement("b");
  name.textContent = text;
  tag.append(name);
  host.append(tag);
  const { width, height } = name.getBoundingClientRect();
  return { tag, wide: width, high: height };
}

/** Puts the names over their points. A name that would meet a name already placed goes up over it. */
export function placeNames(stage: Stage, names: PlacedName[]): void {
  const placed: { x: number; y: number; wide: number }[] = [];
  for (const { over, tag, wide, high } of names) {
    const [x, from] = stage.toScreen(over);
    let y = from;
    for (let i = 0; i < placed.length; i += 1) {
      const other = placed.find((p) => Math.abs(p.x - x) < (p.wide + wide) / 2 + 6 && Math.abs(p.y - y) < high);
      if (!other) break;
      y = other.y - high;
    }
    placed.push({ x, y, wide });
    tag.style.translate = `${x}px ${y}px`;
  }
}
