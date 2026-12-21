import { bossModel, sourceTotal } from "@/lib/frenzyPlayerCards";
import type { PlayerCardModels, PlayerSource } from "@/types/frenzyPlayerCards";
import { KindBar, KindDots } from "./KindChart";
import { PlayerStage } from "./PlayerStage";

interface Props {
  source: PlayerSource;
  models: PlayerCardModels | null;
  team: string;
}

export function BossTile({ source, models, team }: Props): React.ReactElement {
  const model = bossModel(source.name, models);
  return (
    <div className="flex min-w-0 flex-col items-center gap-1 overflow-hidden rounded-lg border bg-muted/30 pb-2 text-center">
      {model ? (
        <PlayerStage models={[model]} kind="tile" view="boss" team={team} label={source.name} size="h-20 w-full" />
      ) : (
        <div className="h-20 w-full" />
      )}
      <span className="w-full truncate px-1 text-xs text-muted-foreground">{source.name}</span>
      <span className="font-rs-bold text-base leading-none tabular-nums">{Math.round(sourceTotal(source)).toLocaleString()}</span>
      <span className="w-full px-2">
        <KindBar byKind={source.parts} height="h-1" />
      </span>
    </div>
  );
}

const GROUP_LABEL = { card: "Card", activity: "Activity", milestone: "Milestone" } as const;

export function GoalRow({ source }: { source: PlayerSource }): React.ReactElement {
  return (
    <li className="flex items-center gap-2 py-1.5">
      <KindDots byKind={source.parts} />
      <span className="min-w-0 flex-1 truncate">{source.name}</span>
      <span className="text-xs text-muted-foreground">{GROUP_LABEL[source.group]}</span>
      <span className="w-14 text-right font-mono tabular-nums">{Math.round(sourceTotal(source)).toLocaleString()}</span>
    </li>
  );
}
