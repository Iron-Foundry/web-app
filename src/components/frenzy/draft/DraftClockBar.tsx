import { memberRank, roundOf, turnHeading } from "@/lib/frenzyDraft";
import { lastDraftedPick, upNext, type MadePick } from "@/lib/frenzyDraftTurn";
import { cn } from "@/lib/utils";
import type { DraftView } from "@/types/frenzyDraft";
import { RankText } from "./RankText";

interface Props {
  view: DraftView;
  /** The viewer is the captain on the clock. */
  yours: boolean;
  /** The captain pick that just landed, while the spotlight shows it. */
  fresh: MadePick | null;
}

/** The sticky turn bar while picks run: the captain on the clock, the next captains, and the last pick. */
export function DraftClockBar({ view, yours, fresh }: Props): React.ReactElement {
  const captain = view.teams.find((t) => t.team_id === view.picking_team_id)?.captain.rsn ?? "";
  const last = lastDraftedPick(view);
  const next = upNext(view, 3);
  return (
    <section
      aria-label="Current pick"
      aria-live="polite"
      className={cn("sticky top-16 z-20 rounded-xl border bg-card p-5", yours ? "draft-yours" : "border-border", fresh && "draft-shine")}
    >
      <div className="draft-clock">
        <div key={view.next_pick} className={cn("min-w-0", fresh && "draft-enter")}>
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {yours ? "Your pick" : "On the clock"} · Pick {view.next_pick} · Round {roundOf(view.next_pick, view.teams.length)}
          </p>
          <p className="font-rs-bold text-4xl leading-tight">
            <span className="draft-name draft-clock-pulse">{captain}</span>
          </p>
          <p className="text-sm text-mk-body">{yours ? "Choose a member from Available below." : turnHeading(view).detail}</p>
        </div>
        {next.length > 0 && (
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Up next</p>
            <ol className="mt-1 space-y-0.5 text-sm">
              {next.map((p) => (
                <li key={p.pick} className="flex items-baseline gap-2">
                  <span className="w-6 text-xs tabular-nums text-muted-foreground">{p.pick}</span>
                  <span className="truncate">{p.captain}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
      {last && <LastPick last={last} fresh={fresh !== null} />}
    </section>
  );
}

function LastPick({ last, fresh }: { last: MadePick; fresh: boolean }): React.ReactElement {
  return (
    <p key={last.pick} className={cn("mt-3 border-t border-border pt-3 text-sm", fresh && "draft-flash draft-enter")}>
      <span className="text-muted-foreground">
        Pick {last.pick} · {last.captain} took
      </span>{" "}
      <b className={cn("font-rs-bold text-lg text-foreground", fresh && "draft-pop")}>{last.member.rsn}</b>{" "}
      <RankText rank={memberRank(last.member)} />
    </p>
  );
}
