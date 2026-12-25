import * as THREE from "three";
import { bossColumns } from "@/components/leaderboards/stage/arenaSet";
import { rimColumns, rimSpills, rockMesh } from "@/components/leaderboards/stage/basalt";
import { dropFigure, figureLoader, fitFigure, type Figure } from "@/components/leaderboards/stage/figure";
import { createStage, type Stage } from "@/components/leaderboards/stage/runtime";
import { livePool } from "@/components/leaderboards/stage/scenery";
import { lamp, patch, sky, sunlight } from "@/components/leaderboards/stage/shapes";
import type { ForgePlan, Prop } from "./forgePlans";

const NO_LIMIT = 99;
/** How far the basalt floor reaches. */
const FLOOR_REACH = 2.1;

type Flow = (delta: number, seconds: number) => void;

function addRoundPool({ scene, world, ground }: Stage): Flow {
  const live = livePool({ radius: 2.88, heart: [0.05, 0.4], embers: 42, bubbles: 6, fire: [26, 8, [0, 0.6, 2]] });
  scene.add(live.fire, lamp("#ff6a1c", 10, 4, [0, 0.8, -2.1]));
  world.add(patch(3, 1, -0.06, "#2a120c"), live.pool, live.embers, live.bubbles, ...rimSpills(), rockMesh(rimColumns(), { reach: 0.01, veins: 0.35, top: 0.6 }, ground));
  return live.update;
}

function addFloor({ scene, world, ground }: Stage, height: number): Flow {
  const floor = new THREE.Group();
  floor.position.y = height;
  floor.add(bossColumns(FLOOR_REACH, height, ground));
  world.add(floor);
  scene.add(lamp("#ff7a1c", 16, 7, [0, 0.4, 2.4]));
  return () => {};
}

/** The ground of the plan and its light. Returns what moves it. */
function addGround(stage: Stage, { ground, floor }: ForgePlan): Flow {
  stage.scene.add(sunlight(2.7, [-2.5, 6, 7]), sunlight(1.6, [2, 5, -6], "#8fa8dc"), sky("#cfd6e6", "#ff6a1c", 1.4));
  return ground === "pool" ? addRoundPool(stage) : addFloor(stage, floor);
}

function standProp({ world, ground }: Stage, figure: Figure, { at: [x, z], scale, turn, rock }: Prop, floor: number): void {
  const spot = new THREE.Group();
  spot.position.set(x, rock?.[0] ?? floor, z);
  if (rock) spot.add(bossColumns(rock[1], rock[0], ground));
  fitFigure(figure, figure.size.y * scale, NO_LIMIT);
  figure.group.rotation.y = turn;
  spot.add(figure.group);
  world.add(spot);
}

export interface ForgeScene {
  dispose: () => void;
}

/** The figures of a plan on its ground. `onLead` says whether the lead model is on the stage. Another model that does not load is left out. */
export function createForge(host: HTMLElement, plan: ForgePlan, label: string, onLead?: (isShown: boolean) => void): ForgeScene {
  const stage = createStage(host, () => plan.view, label);
  const loader = figureLoader(stage.renderer);
  const flow = addGround(stage, plan);
  const figures: Figure[] = [];
  stage.update = (delta, seconds) => {
    figures.forEach(({ mixer }) => mixer?.update(delta));
    flow(delta, seconds);
  };
  const add = async (prop: Prop): Promise<boolean> => {
    try {
      const figure = await loader.load(prop.url);
      if (stage.signal.aborted) { dropFigure(figure); return true; }
      standProp(stage, figure, prop, plan.floor);
      figures.push(figure);
      stage.draw();
      return true;
    } catch (error) {
      console.warn(`The model ${prop.url} did not load`, error);
      return false;
    }
  };
  void add(plan.lead).then((isShown) => { if (!stage.signal.aborted) onLead?.(isShown); });
  plan.others.forEach((other) => void add(other));
  return { dispose: () => { loader.dispose(); stage.dispose(); } };
}
