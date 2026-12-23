import type { Figure, FigureLoader } from "./figure";
import { glide, type Gliding } from "./glide";
import { SUMMIT, SUMMIT_WIDE, type PlayerColumn } from "./mountainLayout";
import { nameTag, type NameTag } from "./names";
import { LIFT_PACE, playerFigure, UNDER, type RankedPlayer } from "./raisedPlayers";
import { risingPillar, type RisingPillar } from "./risingPillar";
import type { Stage } from "./runtime";

const LIFT = 0.38;

export interface SummitPlayer {
  index: number;
  pillar: RisingPillar;
  feet: Gliding;
  figure: Figure | null;
  label: NameTag;
}

export interface Summit {
  list: SummitPlayer[];
  /** Raises the chosen ones: high when one is chosen, slightly when a few are. */
  choose: (indexes: number[]) => void;
  /** A player outside the filter sinks into their pillar. */
  update: (delta: number, passes: (index: number) => boolean) => void;
}

/** The top 3 on their wide pillars. */
export function buildSummit(stage: Stage, loader: FigureLoader, players: RankedPlayer[], columns: PlayerColumn[]): Summit {
  const list = players.slice(0, SUMMIT.length).map(({ name, cap }, index): SummitPlayer => {
    const { x, z, tall } = columns[index]!;
    const pillar = risingPillar(stage, { x, z, tall: tall + LIFT, from: tall, radius: SUMMIT_WIDE, seed: index * 9 + 4, cap, soft: LIFT_PACE });
    return { index, pillar, feet: { at: 0, speed: 0 }, figure: null, label: nameTag(stage.host, `${index + 1}. ${name}`) };
  });
  const stand = async (item: SummitPlayer): Promise<void> => {
    const figure = await playerFigure(loader, players[item.index]!.model);
    if (!figure || stage.signal.aborted) return;
    figure.group.rotation.y = -stage.world.rotation.y;
    item.figure = figure;
    item.pillar.load.add(figure.group);
    stage.draw();
  };
  list.forEach((item) => { void stand(item); });
  return {
    list,
    choose: (indexes) => {
      const lift = indexes.length === 1 ? LIFT : LIFT / 2;
      list.forEach(({ index, pillar }) => pillar.raise(columns[index]!.tall + (indexes.includes(index) ? lift : 0)));
    },
    update: (delta, passes) => list.forEach(({ index, pillar, feet, figure, label }) => {
      pillar.update(delta);
      figure?.mixer?.update(delta);
      const isShown = passes(index);
      label.tag.classList.toggle("is-out", !isShown);
      glide(feet, isShown ? 0 : -UNDER, LIFT_PACE, delta);
      if (!figure) return;
      figure.group.position.y = feet.at;
      figure.group.visible = feet.at > -UNDER;
    }),
  };
}
