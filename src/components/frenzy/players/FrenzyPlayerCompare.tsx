import { X } from "lucide-react";
import { pointsByKind, type PlayerView } from "@/lib/frenzyPlayerCards";
import { statRows } from "@/lib/frenzyPlayerStats";
import type { PlayerStats } from "@/types/frenzyPlayerCards";
import { KindDonut, KindLegend } from "./KindChart";
import { PlayerDuel } from "./PlayerHead";
import { PlayerStatList, PointsDayChart } from "./PlayerStatList";
import { RankTag, TeamTag } from "./PlayerTags";

export const COMPARE_MAX = 4;
const BUTTON = "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-all h-8 gap-1.5 px-3";

interface TrayProps {
  picked: PlayerView[];
  onClear: () => void;
  onCompare: () => void;
}

export function CompareTray({ picked, onClear, onCompare }: TrayProps): React.ReactElement {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-card">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <span className="text-xs uppercase tracking-wider text-muted-foreground">{picked.length} of {COMPARE_MAX}</span>
        {picked.map((v) => (
          <span key={v.player.rsn} className="inline-flex items-center gap-1.5 text-sm">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: v.colour }} />
            {v.player.rsn}
          </span>
        ))}
        <span className="flex-1" />
        <button type="button" onClick={onClear} className={`${BUTTON} hover:bg-accent hover:text-accent-foreground`}>
          Clear
        </button>
        <button
          type="button"
          onClick={onCompare}
          disabled={picked.length < 2}
          className={`${BUTTON} bg-mark text-primary-foreground font-semibold hover:brightness-110 disabled:opacity-50`}
        >
          Compare
        </button>
      </div>
    </div>
  );
}

function CompareColumn({ view, lead, rows, index }: { view: PlayerView; lead: number; rows: ReturnType<typeof statRows> | null; index: number }): React.ReactElement {
  const { player } = view;
  const byKind = pointsByKind(player);
  const leader = player.total >= lead;
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border">
      <div className="border-b bg-muted/30">
        <PlayerDuel view={view} kind="compare" size="h-40" />
      </div>
      <div className="space-y-3 p-4">
        <div className="min-w-0 space-y-0.5">
          <p className="font-rs-bold text-xl truncate">{player.rsn}</p>
          <TeamTag name={view.teamName} colour={view.colour} />
          <div><RankTag rank={player.clan_rank} /></div>
          <p className="text-xs text-muted-foreground">#{view.place} in the event</p>
        </div>
        <div className="flex items-center gap-3">
          <KindDonut byKind={byKind} size={88} centre={Math.round(player.total).toLocaleString()} caption="points" />
          <KindLegend byKind={byKind} compact />
        </div>
        <p className={`text-sm tabular-nums ${leader ? "text-mark font-rs-bold" : "text-muted-foreground"}`}>
          {leader ? "Leader" : `${Math.round(lead - player.total).toLocaleString()} behind`}
        </p>
        {rows && player.stats ? (
          <>
            <PlayerStatList rows={rows} index={index} marked={(rows[0]?.cells.length ?? 0) > 1} />
            <PointsDayChart stats={player.stats} colour={view.colour} />
          </>
        ) : (
          <p className="text-sm text-muted-foreground">No Wise Old Man profile</p>
        )}
      </div>
    </div>
  );
}

/** C3: the picked players side by side; each stat's best among those with stats is gold. */
export function CompareView({ picked, onClose }: { picked: PlayerView[]; onClose: () => void }): React.ReactElement {
  const lead = Math.max(...picked.map((v) => v.player.total));
  const stats = picked.map((v) => v.player.stats).filter((s): s is PlayerStats => s !== null);
  const withStats = picked.filter((v) => v.player.stats !== null).map((v) => v.player.rsn);
  const rows = stats.length ? statRows(stats) : null;
  return (
    <section className="relative space-y-4 rounded-xl border bg-card p-5">
      <h2 className="font-rs-bold text-2xl text-primary">Compare</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {picked.map((v) => (
          <CompareColumn key={v.player.rsn} view={v} lead={lead} rows={rows} index={withStats.indexOf(v.player.rsn)} />
        ))}
      </div>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute top-2 right-2 rounded-md p-1 opacity-80 transition-opacity hover:opacity-100">
        <X className="h-4 w-4" />
      </button>
    </section>
  );
}
