/** A lava lake below a cliff, with no podium. Players or an item stand on plain rock in it. */
import { rockMesh } from "@/components/leaderboards/stage/basalt";
import { bossColumns } from "@/components/leaderboards/stage/arenaSet";
import { addBasin, basinView } from "@/components/leaderboards/stage/basin";
import { cliff, stumps } from "@/components/leaderboards/stage/cliff";
import { figureLoader, fitFigure } from "@/components/leaderboards/stage/figure";
import { createStage } from "@/components/leaderboards/stage/runtime";
import { hash } from "@/components/lava/palette";

export interface LakeCast {
  /** The models of a row of players on the shore. */
  row?: string[];
  /** One model on a rock in the middle. */
  one?: { model: string; tall: number; rock: number; turn?: number };
}

const REACH = 2.9;

export async function createLake(host: HTMLElement, { row = [], one }: LakeCast): Promise<void> {
  const stage = createStage(host, () => ({ ...basinView(REACH, 1.2, 1.75, [0.6, 6.5]), tilt: 0.33 }), "A lava lake");
  const flow = addBasin(stage, REACH);
  const loader = figureLoader(stage.renderer);
  stage.world.add(cliff(REACH + 0.5, stage.ground), stumps(REACH, stage.ground));
  const mixers: { update: (delta: number) => void }[] = [];

  const spots = row.map((_, i) => {
    const share = row.length > 1 ? (i / (row.length - 1)) * 2 - 1 : 0;
    return { x: share * 1.95, z: 0.05 - 0.4 * share * share + (i % 2) * 0.16, tall: 0.34 + 0.26 * hash(i, 501), radius: 0.4, seed: 900 + i, rough: true };
  });
  if (spots.length) stage.world.add(rockMesh(spots, { reach: 0.9, veins: 0.6, top: 1.2 }, stage.ground));
  await Promise.all(row.map(async (model, i) => {
    const figure = await loader.load(model);
    const { x, z, tall } = spots[i]!;
    fitFigure(figure, 1.42, 2);
    figure.group.position.set(x, tall, z);
    figure.group.rotation.y = -x * 0.12;
    if (figure.mixer) mixers.push(figure.mixer);
    stage.world.add(figure.group);
  }));

  if (one) {
    const figure = await loader.load(one.model);
    fitFigure(figure, one.tall, 3);
    figure.group.rotation.y = one.turn ?? 0;
    figure.group.position.set(0.1, one.rock, 0.1);
    if (figure.mixer) mixers.push(figure.mixer);
    const rock = bossColumns(0.95, one.rock, stage.ground);
    rock.position.set(0.1, 0, 0.1);
    stage.world.add(rock, figure.group);
  }
  stage.update = (delta, seconds) => {
    mixers.forEach((mixer) => mixer.update(delta));
    flow(delta, seconds);
  };
}
