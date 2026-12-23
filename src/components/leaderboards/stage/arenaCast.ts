import * as THREE from "three";
import { bossColumns, PODIUM } from "./arenaSet";
import { dropFigure, fitFigure, type Figure, type FigureLoader } from "./figure";
import { nameTag, type PlacedName } from "./names";
import type { Stage } from "./runtime";
import { formationOf, setInStone } from "./team";

/** The boss or the thing a board is about. */
export interface ArenaSubject {
  model: string;
  /** The share of its height that hangs under its body, where a floor of columns is raised for it. */
  floor: number;
  /** The most it may stand, for a small thing such as an item. */
  height: number;
}

export interface CrewFigure {
  model: string | null;
  /** A member with no recorded name stands in basalt. */
  stone: boolean;
}

/** Who stands on one pillar of the podium. */
export interface Platform {
  name: string;
  crew: CrewFigure[];
}

export interface ArenaCast {
  title: string;
  subject: ArenaSubject | null;
  platforms: Platform[];
}

const HEIGHT = 4;
const WIDTH = 3.7;
const BEHIND = 1.15;
const BACK = -0.85;
export const BOSS_X = 0.05;
/** A low boss is raised until its head is at this height. */
const SEEN = 3.1;
const PERCH = 0.5;
const MOST_RAISE = 1.3;
const NAMED_FROM = 768;

export interface StandingBoss {
  figure: Figure;
  model: string;
  /** How high its feet stand. */
  lift: number;
}

/** Fits a boss to the arena, on a floor of columns when it is low or floats. */
export function standBoss({ world, ground }: Stage, figure: Figure, { model, floor, height: most }: ArenaSubject): StandingBoss {
  const perch = floor ? PERCH : 0;
  fitFigure(figure, Math.min(most, HEIGHT - perch), WIDTH, true);
  const { size, group, height } = figure;
  const scale = group.scale.x;
  const lift = Math.max(perch, Math.min(MOST_RAISE, Math.max(0, SEEN - height)));
  if (lift > 0.1) {
    const hangs = perch ? floor * height : 0;
    const plinth = new THREE.Group();
    plinth.scale.setScalar(1 / scale);
    plinth.position.y = hangs / scale;
    plinth.add(bossColumns(Math.min(1.7, Math.max(size.x, size.z) * scale * 0.42), lift + hangs, ground));
    group.add(plinth);
  }
  group.position.set(BOSS_X, lift, Math.min(BACK, BEHIND - (size.z * scale) / 2));
  world.rotation.y = 0;
  world.add(group);
  return { figure, model, lift };
}

export interface StandingPlayers {
  figures: Figure[];
  names: PlacedName[];
}

/** Loads the players of the podium. A figure that does not load is left out. */
export async function loadCrews(loader: FigureLoader, platforms: Platform[]): Promise<(Figure | null)[][]> {
  return Promise.all(platforms.slice(0, PODIUM.length).map(({ crew }) => Promise.all(crew.map(async ({ model, stone }) => {
    const figure = await loader.loadPlayer(model);
    if (figure && stone) setInStone(figure);
    return figure;
  }))));
}

/** Puts the players on their pillars, with a name over each where there is room for names. */
export function standPlayers({ world, host }: Stage, platforms: Platform[], crews: (Figure | null)[][]): StandingPlayers {
  const standing: StandingPlayers = { figures: [], names: [] };
  crews.forEach((crew, at) => {
    const pillar = PODIUM[at]!;
    const { tall, spots } = formationOf(crew.length);
    /* A team stands a little away from the notch the metal runs through. */
    const aside = crew.length > 1 ? Math.sign(pillar.x) * 0.07 : 0;
    crew.forEach((figure, spot) => {
      if (!figure) return;
      const [across, deep] = spots[spot] ?? [0, 0];
      fitFigure(figure, tall, 2);
      figure.group.position.set(pillar.x + aside + across, pillar.tall, pillar.z + deep);
      figure.group.rotation.y = -pillar.x * 0.18;
      if (crew.length > 1) figure.mixer?.update(standing.figures.length * 0.31);
      world.add(figure.group);
      standing.figures.push(figure);
    });
    if (innerWidth < NAMED_FROM) return;
    const over = new THREE.Vector3(pillar.x, pillar.tall + tall + 0.42, pillar.z);
    standing.names.push({ ...nameTag(host, platforms[at]!.name), over });
  });
  return standing;
}

export function clearPlayers({ figures, names }: StandingPlayers): void {
  figures.forEach(dropFigure);
  names.forEach(({ tag }) => tag.remove());
}
