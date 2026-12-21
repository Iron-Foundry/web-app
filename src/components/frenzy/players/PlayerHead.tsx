import { duelModels, stageDrops, topBoss, type PlayerView } from "@/lib/frenzyPlayerCards";
import type { StageKind } from "./three/stage";
import { PlayerStage } from "./PlayerStage";

interface Props {
  view: PlayerView;
  kind: StageKind;
  size: string;
  turn?: boolean;
}

/** The player's character in the gear of their clan rank, facing their top boss. */
export function PlayerDuel({ view, kind, size, turn = false }: Props): React.ReactElement {
  const top = topBoss(view.player, view.models);
  const label = top ? `${view.player.rsn} against ${top.name}` : view.player.rsn;
  return (
    <PlayerStage
      models={duelModels(view.player, view.models)}
      kind={kind}
      view="duel"
      team={view.colour}
      label={label}
      size={size}
      turn={turn}
      drops={stageDrops(view.player)}
    />
  );
}

/** The card head: the duel, the event place and the top boss's name. */
export function PlayerHead({ view }: { view: PlayerView }): React.ReactElement {
  const top = topBoss(view.player, view.models);
  return (
    <div className="relative border-b bg-muted/30">
      <PlayerDuel view={view} kind="head" size="h-56" />
      <span className="absolute left-4 top-2 font-rs-bold text-4xl leading-none text-mark">#{view.place}</span>
      {top && (
        <span className="absolute bottom-2 right-2 text-xs tracking-wider text-muted-foreground">BFF's {top.name}</span>
      )}
    </div>
  );
}
