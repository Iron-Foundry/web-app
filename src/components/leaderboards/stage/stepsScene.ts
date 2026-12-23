import * as THREE from "three";
import { addBasin, basinView } from "./basin";
import { cliff, stumps } from "./cliff";
import { dropFigure, figureLoader, fitFigure, type Figure } from "./figure";
import { nameTag, placeNames, type NameTag } from "./names";
import { hitUnder, isWithin } from "./pick";
import { createStage } from "./runtime";
import { carved } from "./shapes";
import { LIFT, stepsLayout } from "./stepsLayout";
import { addCasket, buildSteps, pileCaskets, stepBacks } from "./stepsSet";

const PLAYER = 1.3;

export interface TierLeader {
  name: string;
  score: number;
  model: string | null;
}

export interface StepsScene {
  /** Raises one step and lowers the others. */
  choose: (index: number) => void;
  /** The top player of each step. A step with none shows its caskets alone. */
  showLeaders: (leaders: (TierLeader | null)[]) => void;
  dispose: () => void;
}

interface Leader {
  figure: Figure | null;
  count: THREE.Group;
  label: NameTag;
}

interface StepsPlan {
  names: string[];
  /** The casket models of all steps but the last, that one holds a pile of them. */
  caskets: string[];
  isPhone: boolean;
  onPick: (index: number) => void;
}

/** The casket steps: a pillar for each tier with its reward casket and its top player, and a wider one for all clues. */
export function createStepsScene(host: HTMLElement, { names, caskets, isPhone, onPick }: StepsPlan): StepsScene {
  const layout = stepsLayout(names.length, isPhone);
  const stage = createStage(host, () => basinView(layout.reach, 2.2, 3.15, [0.9, 7.5]), "The reward caskets of the clue tiers on rising pillars. Press one to open its records. Drag to turn.");
  const loader = figureLoader(stage.renderer);
  const flow = addBasin(stage, layout.reach);
  const steps = buildSteps(stage, names, layout);
  stage.world.add(cliff(layout.reach, stage.ground), stumps(layout.reach, stage.ground), stepBacks(layout.places, stage.ground), ...steps.map(({ pillar }) => pillar.group));
  let leaders: (Leader | null)[] = [];
  let wanted = 0;

  const addCaskets = async (): Promise<void> => {
    const loaded = await Promise.allSettled(caskets.map((model, i) => addCasket(loader, steps[i]!, model, i, layout.wide)));
    if (stage.signal.aborted) return;
    loaded.forEach((result) => { if (result.status === "rejected") console.warn("A casket model did not load", result.reason); });
    pileCaskets(loaded.flatMap((result) => (result.status === "fulfilled" ? [result.value] : [])), steps.at(-1)!, layout.big);
    stage.draw();
  };

  const standLeader = ({ name, score }: TierLeader, figure: Figure | null, i: number): Leader => {
    const { pillar, stand, front } = steps[i]!;
    const count = new THREE.Group().add(carved(score.toLocaleString("en-US"), "#f3e3d6", layout.wide * 1.3));
    count.position.set(0, -0.26 - layout.wide * 0.42, front);
    pillar.load.add(count);
    if (figure) {
      fitFigure(figure, PLAYER, 2);
      figure.group.position.copy(stand);
      figure.mixer?.update(i * 0.41);
      pillar.load.add(figure.group);
    }
    return { figure, count, label: nameTag(host, name) };
  };

  const showLeaders = async (next: (TierLeader | null)[]): Promise<void> => {
    wanted += 1;
    const turn = wanted;
    const figures = await Promise.all(next.map((leader) => loader.loadPlayer(leader?.model ?? null)));
    if (turn !== wanted || stage.signal.aborted) {
      figures.forEach((figure) => figure && dropFigure(figure));
      return;
    }
    for (const leader of leaders) {
      if (!leader) continue;
      if (leader.figure) dropFigure(leader.figure);
      dropFigure({ group: leader.count });
      leader.label.tag.remove();
    }
    leaders = next.map((leader, i) => (leader ? standLeader(leader, figures[i] ?? null, i) : null));
    stage.draw();
  };

  const ray = new THREE.Raycaster();
  const stepAt = (event: MouseEvent): number => {
    const hit = hitUnder(stage, ray, event, steps.map(({ pillar }) => pillar.group));
    return hit ? steps.findIndex(({ pillar }) => isWithin(hit.object, pillar.group)) : -1;
  };
  stage.canvas.addEventListener("pointermove", (event) => {
    if (!event.buttons) stage.canvas.style.cursor = stepAt(event) >= 0 ? "pointer" : "";
  }, { signal: stage.signal });
  stage.canvas.addEventListener("click", (event) => {
    const at = stage.moved ? -1 : stepAt(event);
    if (at >= 0) onPick(at);
  }, { signal: stage.signal });

  stage.drawn = () => placeNames(stage, leaders.flatMap((leader, i) => {
    if (!leader) return [];
    const { pillar, stand } = steps[i]!;
    return [{ ...leader.label, over: new THREE.Vector3(stand.x, PLAYER + 0.3, 0).add(pillar.load.position).add(pillar.group.position) }];
  }));
  stage.update = (delta, seconds) => {
    flow(delta, seconds);
    steps.forEach(({ pillar }) => pillar.update(delta));
    leaders.forEach((leader) => leader?.figure?.mixer?.update(delta));
  };
  void addCaskets();
  return {
    choose: (index) => {
      steps.forEach(({ pillar, tall }, i) => pillar.raise(tall + (i === index ? LIFT : 0)));
      stage.draw();
    },
    showLeaders: (next) => { void showLeaders(next); },
    dispose: () => {
      loader.dispose();
      stage.dispose();
    },
  };
}
