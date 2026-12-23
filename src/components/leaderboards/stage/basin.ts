import { hash } from "@/components/lava/palette";
import { rockMesh } from "./basalt";
import type { Column } from "./pillar";
import type { Stage, View } from "./runtime";
import { livePool } from "./scenery";
import { lamp, sky, sunlight } from "./shapes";

const DEEP = 0.46;

/** Low columns round a long pool. They leave gaps at the front, where the metal runs out. */
function rimOf(reach: number): Column[] {
  const [wide, deep] = [reach + 0.25, (reach + 0.25) * DEEP];
  const total = Math.round(wide * 16);
  return Array.from({ length: total }, (_, i) => {
    const angle = (i / total) * Math.PI * 2;
    const gap = Math.sin(angle) > 0.3 && Math.sin(i * 0.55) > 0.72;
    const away = 1 + 0.05 * hash(i, 31);
    return {
      x: Math.cos(angle) * wide * away, z: Math.sin(angle) * deep * away,
      tall: gap ? -0.05 : 0.06 + (Math.sin(angle) > 0 ? 0.2 : 0.6) * hash(i, 16),
      radius: 0.26 + 0.07 * hash(i, 32), seed: i + 60, slant: (hash(i, 33) - 0.5) * 0.5,
    };
  });
}

/** The camera that shows a whole pool, its rim and the foot of the rim included. */
export function basinView(reach: number, look: number, up: number, fog: [number, number]): View {
  return { look, tilt: 0.17, half: [reach * 1.05 + 0.95, up], below: 0.3, fog };
}

/** Puts a long pool with a broken rim in a stage. Returns what moves it. */
export function addBasin({ scene, world, ground }: Stage, reach: number): (delta: number, seconds: number) => void {
  const live = livePool({ radius: reach + 0.2, heart: [0, 0.2], embers: 40, bubbles: 7, fire: [34, 12, [0, 0.7, 2.6]] });
  live.pool.geometry.scale(1, DEEP, 1);
  live.embers.scale.set(reach / 2.6, 1, 0.9);
  live.bubbles.scale.set(reach / 2.4, 1, 1);
  scene.add(
    live.fire, lamp("#ff7a1c", 14, 7, [-reach * 0.7, 0.6, 1.6]), lamp("#ff7a1c", 14, 7, [reach * 0.7, 0.6, 1.6]),
    sunlight(2.7, [-2.5, 6, 7]), sunlight(1.4, [2, 5, -6], "#8fa8dc"), sky("#cfd6e6", "#ff6a1c", 1.4),
  );
  world.add(live.pool, live.embers, live.bubbles, rockMesh(rimOf(reach), { reach: 0.01, veins: 0.35, top: 0.6 }, ground));
  return live.update;
}
