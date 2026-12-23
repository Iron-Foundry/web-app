import type { FigureLoader, Figure } from "./figure";
import { dropFigure, fitFigure } from "./figure";
import { groundAt, spread, type PlayerColumn, type Spot } from "./mountainLayout";
import { nameTag, type NameTag } from "./names";
import { risingPillar, type RisingPillar } from "./risingPillar";
import type { Stage } from "./runtime";

export const RAISED_PLAYER = 1.05;
export const LIFT_PACE = 4.2;
/** A closed player is this far under the top of its column, so the rock covers it. */
export const UNDER = RAISED_PLAYER + 0.35;
const RADIUS = 0.23;
const TO_THE_SIDE = 0.55;
const GROUP_GAP = 0.85;

/** One ranked player as the scene draws them. */
export interface RankedPlayer {
  name: string;
  points: number;
  model: string | null;
  /** The colour of the top of the column. */
  cap: string;
}

interface Goal extends Spot {
  index: number;
  high: number;
  isGrouped: boolean;
}

export interface Raised extends Goal {
  pillar: RisingPillar;
  figure: Figure | null;
  label: NameTag;
  /** The height it goes down to. */
  low: number;
  isLeaving: boolean;
}

export interface RaisedPlayers {
  list: () => Raised[];
  /** Raises one player high or a few slightly, and lowers all others. */
  choose: (indexes: number[]) => Promise<void>;
  update: (delta: number) => void;
}

export async function playerFigure(loader: FigureLoader, model: string | null): Promise<Figure | null> {
  const figure = await loader.loadPlayer(model);
  if (figure) fitFigure(figure, RAISED_PLAYER, 2);
  return figure;
}

const highOver = (ground: number): number => Math.max(ground + 0.8, 1.45);
const slightlyOver = (ground: number): number => Math.max(ground + 0.4, 0.9);

/** The players that stand up out of the side of the mountain, each on a pillar that rises and sinks with them. */
export function raisedPlayers(stage: Stage, loader: FigureLoader, players: RankedPlayer[], columns: PlayerColumn[], turnTo: (angle: number) => void): RaisedPlayers {
  let raised: Raised[] = [];
  let wanted = 0;

  const remove = ({ pillar, label }: Raised): void => {
    dropFigure(pillar);
    label.tag.remove();
  };
  const standing = (index: number): Raised | undefined => raised.find((item) => item.index === index && !item.isLeaving);

  /* One player stands on their own column, a little beside the summit. */
  const planOne = (index: number): Goal[] => {
    const { x, z } = standing(index) ?? columns[index]!;
    turnTo(TO_THE_SIDE - Math.atan2(x, z));
    return [{ index, x, z, high: highOver(groundAt(columns, { x, z })), isGrouped: false }];
  };
  /* A few players stand on the front of the mountain, apart from each other. A group that gets smaller stays where it is. */
  const planGroup = (indexes: number[]): Goal[] => {
    const up = indexes.map(standing).filter((item) => item?.isGrouped);
    const slight = (index: number, spot: Spot): Goal => ({ index, x: spot.x, z: spot.z, high: slightlyOver(groundAt(columns, spot)), isGrouped: true });
    if (up.length === indexes.length) return up.map((item) => slight(item!.index, item!));
    const { turn, places } = spread(indexes.map((i) => columns[i]!), GROUP_GAP);
    turnTo(turn);
    return indexes.map((index, i) => slight(index, places[i]!));
  };
  const isAt = (goal: Goal, item: Raised): boolean => item.index === goal.index && Math.hypot(item.x - goal.x, item.z - goal.z) < 0.05;

  const raise = (goal: Goal, figure: Figure | null): void => {
    const { index, x, z, high } = goal;
    const ground = groundAt(columns, goal);
    const { name, cap } = players[index]!;
    const pillar = risingPillar(stage, { x, z, tall: highOver(ground), from: ground - UNDER, radius: RADIUS, seed: index, cap, soft: LIFT_PACE });
    if (figure) pillar.load.add(figure.group);
    raised.push({ ...goal, pillar, figure, label: nameTag(stage.host, `${index + 1}. ${name}`), low: ground - UNDER, isLeaving: false });
    stage.world.add(pillar.group);
    pillar.raise(high);
  };

  const choose = async (indexes: number[]): Promise<void> => {
    wanted += 1;
    const turn = wanted;
    const plan = indexes.length === 0 ? [] : indexes.length === 1 ? planOne(indexes[0]!) : planGroup(indexes);
    for (const item of raised) {
      const goal = plan.find((g) => isAt(g, item));
      item.isLeaving = !goal;
      item.isGrouped = goal?.isGrouped ?? false;
      item.pillar.raise(goal ? goal.high : item.low);
      item.label.tag.classList.toggle("is-out", !goal);
    }
    if (stage.calm) {
      raised.filter(({ isLeaving }) => isLeaving).forEach(remove);
      raised = raised.filter(({ isLeaving }) => !isLeaving);
    }
    const missing = plan.filter((goal) => !raised.some((item) => isAt(goal, item)));
    const figures = await Promise.all(missing.map(({ index }) => playerFigure(loader, players[index]!.model)));
    if (turn !== wanted || stage.signal.aborted) {
      figures.forEach((figure) => figure && dropFigure(figure));
      return;
    }
    missing.forEach((goal, i) => raise(goal, figures[i] ?? null));
  };

  return {
    list: () => raised,
    choose,
    update: (delta) => {
      for (const { pillar, figure } of raised) {
        pillar.update(delta);
        figure?.mixer?.update(delta);
      }
      const gone = raised.filter(({ isLeaving, pillar }) => isLeaving && pillar.at === pillar.goal);
      if (!gone.length) return;
      gone.forEach(remove);
      raised = raised.filter((item) => !gone.includes(item));
    },
  };
}
