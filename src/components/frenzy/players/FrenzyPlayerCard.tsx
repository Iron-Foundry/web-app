import { Check } from "lucide-react";
import { cardsOf, pointsByKind, type PlayerView } from "@/lib/frenzyPlayerCards";
import { BossTile } from "./BossTile";
import { KindDonut, KindLegend } from "./KindChart";
import { PlayerHead } from "./PlayerHead";
import { RankTag, TeamTag } from "./PlayerTags";

const CARD = "w-full overflow-hidden rounded-xl border bg-card text-left transition-colors hover:bg-muted/40";
const OUTLINE =
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-all h-8 gap-1.5 px-3 border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground";

interface Props {
  view: PlayerView;
  picked: boolean;
  canPick: boolean;
  onOpen: () => void;
  onPick: () => void;
}

/** The H1 card: the player against their top boss, the points by kind and the top 3 bosses. */
export function FrenzyPlayerCard({ view, picked, canPick, onOpen, onPick }: Props): React.ReactElement {
  const { player } = view;
  const byKind = pointsByKind(player);
  return (
    <div className="relative">
      <button
        type="button"
        aria-pressed={picked}
        disabled={!picked && !canPick}
        onClick={onPick}
        className={`absolute top-2 right-2 z-20 ${OUTLINE} ${picked ? "border-primary text-primary" : ""} disabled:opacity-50`}
      >
        {picked && <Check className="h-4 w-4" strokeWidth={2.5} />}
        Compare
      </button>
      <button type="button" onClick={onOpen} className={CARD}>
        <PlayerHead view={view} />
        <div className="space-y-4 p-5">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <p className="font-rs-bold text-2xl truncate">{player.rsn}</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                <TeamTag name={view.teamName} colour={view.colour} />
                <RankTag rank={player.clan_rank} />
              </div>
            </div>
            <div className="text-right">
              <p className="font-rs-bold text-2xl leading-none tabular-nums">{Math.round(player.total).toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">points</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <KindDonut byKind={byKind} size={96} />
            <KindLegend byKind={byKind} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {cardsOf(player).slice(0, 3).map((s) => (
              <BossTile key={s.name} source={s} models={view.models} team={view.colour} />
            ))}
          </div>
        </div>
      </button>
    </div>
  );
}
