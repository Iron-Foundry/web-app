import { ARENA_VIEW, buildArena } from "./arenaSet";
import { BOSS_X, clearPlayers, loadCrews, standBoss, standPlayers, type ArenaCast, type StandingBoss, type StandingPlayers } from "./arenaCast";
import { dropFigure, figureLoader, type Figure } from "./figure";
import { sparkBurst } from "./floaters";
import { placeNames } from "./names";
import { createStage } from "./runtime";

const RISE = 0.75;
const SINK = 0.28;

export interface ArenaScene {
  show: (cast: ArenaCast) => void;
  dispose: () => void;
}

interface Move {
  at: number;
  seconds: number;
  change: (share: number) => void;
  done: () => void;
}

const easeOut = (t: number): number => 1 - (1 - t) ** 3;

/** The basalt arena: a boss in the pool and the top 3 on the podium. `onSubject` says whether the model of the boss is on the stage. */
export function createArenaScene(host: HTMLElement, onSubject: (isShown: boolean) => void): ArenaScene {
  const stage = createStage(host, () => ARENA_VIEW, "The board in 3D. Drag to turn.");
  const loader = figureLoader(stage.renderer);
  const flow = buildArena(stage);
  const sparks = sparkBurst();
  stage.world.add(sparks.mesh);
  const moves = new Set<Move>();
  let boss: StandingBoss | null = null;
  let players: StandingPlayers = { figures: [], names: [] };
  let wanted = 0;

  const move = (seconds: number, change: (share: number) => void): Promise<void> => {
    if (stage.calm) {
      change(1);
      stage.draw();
      return Promise.resolve();
    }
    return new Promise((done) => { moves.add({ at: 0, seconds, change, done }); });
  };
  const sink = ({ figure, lift }: StandingBoss): Promise<void> => move(SINK, (t) => {
    figure.group.position.y = lift - (figure.height + lift) * t * t;
  });
  const rise = ({ figure, lift }: StandingBoss): Promise<void> => move(RISE, (t) => {
    if (boss?.figure !== figure) return;
    figure.group.position.y = lift - (figure.height + lift) * (1 - easeOut(t));
  });

  stage.drawn = () => placeNames(stage, players.names);
  stage.update = (delta, seconds) => {
    for (const step of moves) {
      step.at = Math.min(1, step.at + delta / step.seconds);
      step.change(step.at);
      if (step.at === 1) {
        moves.delete(step);
        step.done();
      }
    }
    boss?.figure.mixer?.update(delta);
    players.figures.forEach(({ mixer }) => mixer?.update(delta));
    sparks.update(delta);
    flow(delta, seconds);
  };

  const loadSubject = async ({ subject }: ArenaCast): Promise<Figure | null> => {
    if (!subject) return null;
    try {
      return await loader.load(subject.model);
    } catch (error) {
      console.warn(`The model ${subject.model} did not load`, error);
      return null;
    }
  };

  const show = async (cast: ArenaCast): Promise<void> => {
    wanted += 1;
    const turn = wanted;
    const isLate = (): boolean => turn !== wanted || stage.signal.aborted;
    /* Another mode of the same boss changes the players and leaves the boss where it stands. */
    const isKept = boss !== null && boss.model === cast.subject?.model;
    stage.canvas.setAttribute("aria-label", `${cast.title} in 3D. Drag to turn.`);
    clearPlayers(players);
    players ={ figures: [], names: [] };
    const leaving = isKept ? null : boss;
    if (!isKept) boss = null;
    stage.draw();
    const loading = Promise.all([isKept ? null : loadSubject(cast), loadCrews(loader, cast.platforms)]);
    if (leaving) {
      await sink(leaving);
      dropFigure(leaving.figure);
    }
    const [figure, crews] = await loading;
    if (isLate()) {
      [figure, ...crews.flat()].forEach((late) => late && dropFigure(late));
      return;
    }
    players = standPlayers(stage, cast.platforms, crews);
    if (isKept) {
      stage.draw();
      return;
    }
    onSubject(figure !== null);
    if (!figure || !cast.subject) {
      stage.draw();
      return;
    }
    boss = standBoss(stage, figure, cast.subject);
    figure.group.position.y = -figure.height;
    if (!stage.calm) sparks.start([BOSS_X, figure.group.position.z]);
    await rise(boss);
  };

  return {
    show: (cast) => { void show(cast); },
    dispose: () => {
      loader.dispose();
      stage.dispose();
    },
  };
}
