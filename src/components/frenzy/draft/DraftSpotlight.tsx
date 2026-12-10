import { memberRank } from "@/lib/frenzyDraft";
import type { MadePick } from "@/lib/frenzyDraftTurn";

/** The full-screen announcement of a captain pick; its `draft-spot` animation hides it after 3.2 s. */
export function DraftSpotlight({ made }: { made: MadePick }): React.ReactElement {
  const rank = memberRank(made.member);
  const points = made.member.points;
  const facts = [rank, points === null ? null : `${points.toLocaleString()} points`].filter(Boolean).join(" · ");
  return (
    <div className="draft-spot" role="status" aria-live="assertive">
      <div className="draft-spot-card">
        <span className="draft-burst" aria-hidden />
        <span className="draft-burst draft-burst-blue" aria-hidden />
        <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
          Pick {made.pick} · {made.captain} takes
        </p>
        <p className="font-rs-bold text-6xl leading-tight">
          <span className="draft-name">{made.member.rsn}</span>
        </p>
        {facts && <p className="text-lg text-mk-body">{facts}</p>}
      </div>
    </div>
  );
}
