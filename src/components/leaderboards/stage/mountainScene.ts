import * as THREE from "three";
import { rimColumns, rimSpills, rockMesh } from "./basalt";
import { watchColumns } from "./columnPointer";
import { figureLoader } from "./figure";
import { glide } from "./glide";
import { playerColumns, SUMMIT } from "./mountainLayout";
import { mountainRock } from "./mountainRock";
import { nameTag, placeNames, type NameTag } from "./names";
import { hitUnder, isWithin } from "./pick";
import { raisedPlayers, RAISED_PLAYER, type RankedPlayer, type Raised } from "./raisedPlayers";
import { createStage, type Stage, type View } from "./runtime";
import { livePool } from "./scenery";
import { lamp, sky, sunlight } from "./shapes";
import { buildSummit, type SummitPlayer } from "./summit";

const VIEW: View = { look: 1.8, tilt: 0.27, half: [3.45, 2.95], fog: [2.2, 9] };
const TURN_PACE = 3.4;
const DIM_PACE = 7;
const DIM = 0.16;
/** One step this long brings each soft motion to its end, for a scene that stands still. */
const TO_THE_END = 60;

export interface MountainScene {
  /** One player rises high, a few rise slightly, and with an empty list all go down. */
  choose: (indexes: number[]) => void;
  /** Columns outside the filter go dark. */
  filter: (passes: (index: number) => boolean) => void;
  dispose: () => void;
}

function addGround({ scene, world, ground }: Stage): (delta: number, seconds: number) => void {
  const live = livePool({ radius: 2.88, heart: [0, 0], embers: 46, bubbles: 6, fire: [22, 8, [0, 0.6, 3]] });
  live.bubbles.scale.set(1.28, 1, 1.28);
  scene.add(live.fire, lamp("#ff7a1c", 10, 6, [-2.6, 0.5, 1]), lamp("#ff7a1c", 10, 6, [2.6, 0.5, 1]), sunlight(2.9, [-3, 6, 6]), sunlight(1.6, [3, 5, -6], "#8fa8dc"), sky("#dfe4f0", "#ff6a1c", 1.5));
  world.add(live.pool, live.embers, live.bubbles, rockMesh(rimColumns(), { reach: 0.01, veins: 0.35, top: 0.6 }, ground), ...rimSpills());
  return live.update;
}

const overHead = ({ pillar }: SummitPlayer | Raised): THREE.Vector3 =>
  new THREE.Vector3(0, RAISED_PLAYER + 0.3, 0).add(pillar.load.position).add(pillar.group.position);

/** All ranked players as basalt columns, the top 3 on the summit. A pressed column rises with its player. */
export function createMountainScene(host: HTMLElement, players: RankedPlayer[], onPick: (index: number) => void): MountainScene {
  const stage = createStage(host, () => VIEW, "All ranked players as columns, the top 3 at the summit. Press a column to raise its player. Drag to turn.");
  const loader = figureLoader(stage.renderer);
  const flow = addGround(stage);
  const columns = playerColumns(players.map(({ points }) => points));
  const summit = buildSummit(stage, loader, players, columns);
  const rock = mountainRock(columns.slice(SUMMIT.length), players.slice(SUMMIT.length).map(({ cap }) => cap), stage.ground);
  stage.world.add(rock.mesh, ...summit.list.map(({ pillar }) => pillar.group));

  const turning = { at: 0, speed: 0 };
  let goal: number | null = null;
  const turnTo = (angle: number): void => {
    const now = stage.world.rotation.y;
    goal = now + Math.atan2(Math.sin(angle - now), Math.cos(angle - now));
  };
  const raised = raisedPlayers(stage, loader, players, columns, turnTo);
  const standing = (): (SummitPlayer | Raised)[] => [...summit.list, ...raised.list()];

  const shades = players.map(() => ({ at: 1, speed: 0 }));
  let passes: (index: number) => boolean = () => true;
  let picked: number[] = [];
  let pointed = -1;
  let hint: NameTag | null = null;

  const paint = (): void => {
    rock.paint(shades.slice(SUMMIT.length).map(({ at }) => at), pointed - SUMMIT.length);
    summit.list.forEach(({ index, pillar }) => pillar.rock.material.color.setScalar(shades[index]!.at));
  };
  const dim = (delta: number): void => {
    const goalOf = (i: number): number => (passes(i) ? 1 : DIM);
    if (shades.every((shade, i) => shade.at === goalOf(i) && shade.speed === 0)) return;
    shades.forEach((shade, i) => glide(shade, goalOf(i), DIM_PACE, delta));
    paint();
  };
  const turnWorld = (delta: number): void => {
    if (goal === null) return;
    turning.at = stage.world.rotation.y;
    stage.world.rotation.y = glide(turning, goal, TURN_PACE, delta);
    if (turning.at === goal) goal = null;
  };
  const faceFront = (): void => standing().forEach(({ figure }) => { if (figure) figure.group.rotation.y = -stage.world.rotation.y; });
  const settle = (): void => {
    if (stage.calm) {
      turnWorld(TO_THE_END);
      dim(TO_THE_END);
      summit.update(TO_THE_END, passes);
    }
    faceFront();
    stage.draw();
  };

  const point = (index: number): void => {
    if (index === pointed) return;
    hint?.tag.remove();
    pointed = index;
    const isNamed = index < SUMMIT.length || picked.includes(index);
    hint = isNamed ? null : nameTag(host, `${index + 1}. ${players[index]!.name}`);
    paint();
    stage.draw();
  };
  const ray = new THREE.Raycaster();
  const playerAt = (event: MouseEvent): number => {
    const hit = hitUnder(stage, ray, event, [rock.mesh, ...standing().map(({ pillar }) => pillar.rock)]);
    if (!hit) return -1;
    const index = hit.object === rock.mesh
      ? rock.columnOf(hit.faceIndex ?? 0) + SUMMIT.length
      : standing().find(({ pillar }) => isWithin(hit.object, pillar.rock))?.index ?? -1;
    return index >= 0 && passes(index) ? index : -1;
  };
  watchColumns(stage, { playerAt, onPoint: point, onPick, onGrab: () => { goal = null; turning.speed = 0; } });

  stage.drawn = () => {
    const names = standing().map((item) => ({ ...item.label, over: overHead(item) }));
    const column = columns[pointed];
    if (hint && column) names.push({ ...hint, over: new THREE.Vector3(column.x, column.tall + 0.35, column.z) });
    /* A name on its way out is placed last, so it moves no other name. */
    const isOut = ({ tag }: NameTag): boolean => tag.classList.contains("is-out");
    placeNames(stage, [...names.filter((name) => !isOut(name)), ...names.filter(isOut)]);
  };
  stage.update = (delta, seconds) => {
    flow(delta, seconds);
    turnWorld(delta);
    faceFront();
    dim(delta);
    summit.update(delta, passes);
    raised.update(delta);
  };
  paint();

  return {
    choose: (indexes) => {
      picked = indexes;
      summit.choose(indexes);
      const others = indexes.filter((index) => index >= SUMMIT.length);
      if (indexes.length && !others.length) turnTo(0);
      void raised.choose(others).then(() => { if (!stage.signal.aborted) settle(); });
      settle();
    },
    filter: (next) => {
      passes = next;
      settle();
    },
    dispose: () => {
      loader.dispose();
      stage.dispose();
    },
  };
}
