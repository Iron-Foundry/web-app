import { X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cardsOf, goalsOf, pointsByKind, type PlayerView } from "@/lib/frenzyPlayerCards";
import { statRows } from "@/lib/frenzyPlayerStats";
import { BossTile, GoalRow } from "./BossTile";
import { KindDonut, KindLegend } from "./KindChart";
import { PlayerDuel } from "./PlayerHead";
import { PlayerStatList, PointsDayChart } from "./PlayerStatList";
import { RankTag, TeamTag } from "./PlayerTags";

function SectionLabel({ text }: { text: string }): React.ReactElement {
  return <p className="text-xs uppercase tracking-wider text-muted-foreground">{text}</p>;
}

/** The C3 stats of one player: how far behind the event leader, the Wise Old Man list and points per day. */
function EventStats({ view, lead }: { view: PlayerView; lead: number }): React.ReactElement {
  const { player } = view;
  const gap = Math.round(lead - player.total);
  return (
    <>
      <SectionLabel text="Event stats" />
      {gap <= 0 ? (
        <p className="text-sm font-rs-bold text-mark">Event leader</p>
      ) : (
        <p className="text-sm tabular-nums text-muted-foreground">{gap.toLocaleString()} behind the leader</p>
      )}
      {player.stats ? (
        <>
          <PlayerStatList rows={statRows([player.stats])} index={0} marked={false} />
          <PointsDayChart stats={player.stats} colour={view.colour} />
        </>
      ) : (
        <p className="text-sm text-muted-foreground">No Wise Old Man profile</p>
      )}
    </>
  );
}

interface Props {
  view: PlayerView | null;
  lead: number;
  onClose: () => void;
}

export function FrenzyPlayerDialog({ view, lead, onClose }: Props): React.ReactElement {
  const byKind = view ? pointsByKind(view.player) : {};
  const goals = view ? goalsOf(view.player) : [];
  return (
    <Dialog open={view !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent showCloseButton={false} className="gap-0 overflow-hidden p-0">
        {view && (
          <>
            <div className="relative border-b bg-muted/30">
              <PlayerDuel view={view} kind="dialog" size="h-56" turn />
              <span className="absolute bottom-2 left-3 text-xs text-muted-foreground">Drag to turn</span>
            </div>
            <div className="grid max-h-[60vh] gap-4 overflow-y-auto p-6">
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <DialogTitle className="font-rs-bold text-3xl leading-none truncate">{view.player.rsn}</DialogTitle>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                    <TeamTag name={view.teamName} colour={view.colour} />
                    <RankTag rank={view.player.clan_rank} />
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-rs-bold text-3xl leading-none text-mark tabular-nums">
                    {Math.round(view.player.total).toLocaleString()}
                  </p>
                  <DialogDescription className="text-xs text-muted-foreground">
                    points · #{view.place} in the event
                  </DialogDescription>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-5">
                <KindDonut byKind={byKind} size={140} centre={Math.round(view.player.total).toLocaleString()} caption="points" />
                <KindLegend byKind={byKind} />
              </div>
              <SectionLabel text="Boss cards" />
              <div className="grid gap-2 grid-cols-2 sm:grid-cols-4">
                {cardsOf(view.player).map((s) => (
                  <BossTile key={s.name} source={s} models={view.models} team={view.colour} />
                ))}
              </div>
              {goals.length > 0 && (
                <>
                  <SectionLabel text="Goals" />
                  <ul className="divide-y divide-border text-sm">
                    {goals.map((g) => <GoalRow key={`${g.group}-${g.name}`} source={g} />)}
                  </ul>
                </>
              )}
              <EventStats view={view} lead={lead} />
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="absolute top-2 right-2 rounded-md bg-background/80 p-1 opacity-80 transition-opacity hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
