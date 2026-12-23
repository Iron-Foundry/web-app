import * as THREE from "three";
import { rockMesh } from "./basalt";
import { addBasin, basinView } from "./basin";
import { dropFigure, figureLoader, fitFigure, type Figure } from "./figure";
import { nameTag, placeNames, type PlacedName } from "./names";
import { FLAT, type Column } from "./pillar";
import { createStage } from "./runtime";
import { carved } from "./shapes";
import { columnSpill } from "./stream";

const FULL = 4.1;
const STEP = 0.98;
const RADIUS = 0.5;
const PLAYER = 1.25;
const SPILLS = [0.36, 0.28, 0.24];

/** One player of the scene: how much of the log they fill, and the model they stand as. */
export interface LogStand {
  name: string;
  slots: number;
  model: string | null;
}

export interface LogsScene {
  show: (stands: LogStand[]) => void;
  dispose: () => void;
}

/** First place in the middle, then left and right in turn, on a slow curve back. */
function spotOf(place: number): { x: number; z: number } {
  const x = (place % 2 ? -1 : 1) * Math.ceil(place / 2) * STEP;
  return { x, z: 0.75 - 0.028 * x * x };
}

function placeColor(place: number): string {
  if (place === 0) return "#ffd76a";
  return place < 3 ? "#ff9a2e" : "#e0704a";
}

function columnParts({ x, z, tall }: Column, slots: number, place: number): THREE.Mesh[] {
  const front = z + RADIUS * FLAT + 0.012;
  const number = carved(String(place + 1), placeColor(place), 1.26);
  number.position.set(x, tall - 0.3, front);
  const count = carved(slots.toLocaleString("en-US"), "#f3e3d6", 1.03);
  count.position.set(x, tall - 0.62, front);
  const width = SPILLS[place];
  if (!width) return [number, count];
  return [number, count, columnSpill({ x, z, tall, wall: RADIUS * FLAT, start: 0.2, out: FLAT * (x > 0 ? -1 : 1), width, seed: place * 11 + 2 })];
}

/** The highest collection logs on basalt columns, each as tall as the share of the log it fills. */
export function createLogsScene(host: HTMLElement, max: number, count: number): LogsScene {
  const reach = (count * STEP) / 2 + 0.1;
  const stage = createStage(host, () => basinView(reach, 2.6, 3.5, [1.2, 9]), "The highest collection logs on basalt columns. Drag to turn.");
  const loader = figureLoader(stage.renderer);
  const flow = addBasin(stage, reach);
  let shown = new THREE.Group();
  let players: Figure[] = [];
  let names: PlacedName[] = [];
  let wanted = 0;

  const show = async (stands: LogStand[]): Promise<void> => {
    wanted += 1;
    const turn = wanted;
    const top = stands.slice(0, count);
    const figures = await Promise.all(top.map(({ model }) => loader.loadPlayer(model)));
    if (turn !== wanted || stage.signal.aborted) {
      figures.forEach((figure) => figure && dropFigure(figure));
      return;
    }
    players.forEach(dropFigure);
    names.forEach(({ tag }) => tag.remove());
    dropFigure({ group: shown });
    shown = new THREE.Group();
    const columns = top.map(({ slots }, i): Column => ({ ...spotOf(i), tall: (FULL * slots) / Math.max(1, max), radius: RADIUS, seed: i * 7 + 3, rough: true }));
    shown.add(rockMesh(columns, { reach: 1.5, veins: 0.55, top: 2.6 }, stage.ground), ...columns.flatMap((column, i) => columnParts(column, top[i]!.slots, i)));
    figures.forEach((figure, i) => {
      if (!figure) return;
      const { x, z, tall } = columns[i]!;
      fitFigure(figure, PLAYER, 2);
      figure.group.position.set(x, tall, z);
      figure.group.rotation.y = -x * 0.06;
      figure.mixer?.update(i * 0.37);
      stage.world.add(figure.group);
    });
    players = figures.filter((figure) => figure !== null);
    names = columns.map(({ x, z, tall }, i) => ({ ...nameTag(host, top[i]!.name), over: new THREE.Vector3(x, tall + PLAYER + 0.3, z) }));
    stage.world.add(shown);
    stage.draw();
  };

  stage.drawn = () => placeNames(stage, names);
  stage.update = (delta, seconds) => {
    flow(delta, seconds);
    players.forEach(({ mixer }) => mixer?.update(delta));
  };
  return {
    show: (stands) => { void show(stands); },
    dispose: () => {
      loader.dispose();
      stage.dispose();
    },
  };
}
