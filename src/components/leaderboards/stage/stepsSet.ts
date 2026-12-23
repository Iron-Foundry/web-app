import * as THREE from "three";
import { hash } from "@/components/lava/palette";
import { rockMesh, type RockMesh } from "./basalt";
import { fitFigure, type Figure, type FigureLoader } from "./figure";
import { FLAT, type Column } from "./pillar";
import { risingPillar, type RisingPillar } from "./risingPillar";
import type { Stage } from "./runtime";
import { carved } from "./shapes";
import { LIFT, type StepPlace, type StepsLayout } from "./stepsLayout";
import { columnSpill } from "./stream";

export interface Step extends StepPlace {
  pillar: RisingPillar;
  /** How far the front side is from the middle. */
  front: number;
  /** Where the top player of the tier stands. */
  stand: THREE.Vector3;
}

/** The pillars of the tiers with their names. Lava runs from every second one, and from the last. */
export function buildSteps(stage: Stage, names: string[], { places, wide: narrow, big }: StepsLayout): Step[] {
  return places.map((place, i) => {
    const { x, z, tall, wide } = place;
    const isLast = i === places.length - 1;
    const pillar = risingPillar(stage, { x, z, tall: tall + LIFT, from: tall, radius: wide, seed: i * 13 + 5 });
    if (i % 2 || isLast) {
      const wall = wide * FLAT;
      pillar.rock.add(columnSpill({ x: 0, z: 0, tall: tall + LIFT, wall, start: wall - 0.3, out: -FLAT, width: 0.34, seed: i * 7 + 1 }));
    }
    const front = wide * FLAT + 0.015;
    const title = carved(names[i] ?? "", "#ffd76a", narrow * 1.5);
    title.position.set(0, -0.26, front);
    pillar.load.add(title);
    const stand = isLast ? new THREE.Vector3(-big * 0.5, 0, -big * 0.24) : new THREE.Vector3(-narrow * 0.32, 0, -narrow * 0.12);
    return { ...place, pillar, front, stand };
  });
}

/** Lower columns that lean on the backs of the steps, so the steps are one piece of rock. */
export function stepBacks(places: StepPlace[], ground: THREE.Color): RockMesh {
  const columns = places.flatMap(({ x, z, tall, wide }, i) => Array.from({ length: 4 }, (_, k): Column => {
    const seed = i * 4 + k;
    return {
      x: x + (k - 1.5) * wide * 0.56, z: z - wide * 0.96 - 0.3 * hash(seed, 71), tall: tall * (0.45 + 0.7 * hash(seed, 72)),
      radius: 0.24 + 0.08 * hash(seed, 73), seed: seed + 400, slant: (hash(seed, 74) - 0.5) * 0.5, rough: true,
    };
  }));
  return rockMesh(columns, { reach: 1.1, veins: 0.45, top: 2.2 }, ground);
}

/** A casket model holds the tilt of its inventory icon: turned 30 degrees and tipped 26. */
const TURNED = THREE.MathUtils.degToRad(30);
const TIPPED = THREE.MathUtils.degToRad(26);

/** Puts the casket of a tier on its step. Flat again, it looks a little to the middle of the row. */
export async function addCasket(loader: FigureLoader, { pillar, x }: Step, model: string, i: number, narrow: number): Promise<Figure> {
  const casket = await loader.load(model, new THREE.Euler(-TIPPED, -TURNED - 0.12 - x * 0.05, 0, "YXZ"));
  fitFigure(casket, 0.56 + i * 0.035, narrow * 0.95);
  casket.group.position.set(narrow * 0.36, 0, narrow * 0.34);
  pillar.load.add(casket.group);
  return casket;
}

/** The pile on the last step: four caskets on the rock and two on top. */
const PILE = [
  { side: -0.5, layer: 0, row: 0 }, { side: 0.5, layer: 0, row: 0 }, { side: -0.5, layer: 0, row: -1 },
  { side: 0.5, layer: 0, row: -1 }, { side: 0, layer: 1, row: -1 }, { side: 0, layer: 1, row: 0 },
];

/** Piles a copy of each casket on a step. */
export function pileCaskets(caskets: Figure[], { pillar }: Step, big: number): void {
  const wide = big * 0.48;
  caskets.forEach(({ group, size }, i) => {
    const spot = PILE[i];
    if (!spot) return;
    const casket = group.clone();
    casket.scale.setScalar(wide / size.x);
    casket.position.set(big * 0.21 + spot.side * wide * 1.03, spot.layer * (size.y / size.x) * wide * 0.97, big * 0.3 + spot.row * (size.z / size.x) * wide * 1.03);
    pillar.load.add(casket);
  });
}
