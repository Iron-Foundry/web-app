import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "../__root";
import { registerPage } from "@/lib/permissions";
import { tiersOf } from "@/components/frenzy/board/cards";
import { EventTable } from "@/components/frenzy/board/FrenzyTable";
import { FrenzyLeaderboard } from "@/components/frenzy/FrenzyLeaderboard";
import { FrenzySignupsPanel } from "@/components/frenzy/FrenzySignupsPanel";
import { FrenzySubmissionStats } from "@/components/frenzy/FrenzySubmissionStats";
import { FrenzyFrame } from "@/components/frenzy/pages/FrenzyFrame";
import { EventGraphs } from "@/components/frenzy/pages/FrenzyGraphs";
import { WholeBoard } from "@/components/frenzy/pages/WholeBoard";
import { useActiveBoard, useActiveEvent } from "@/hooks/useFrenzy";
import { useFrenzyDraft } from "@/hooks/useFrenzyDraft";
import { hasTeamsPlaying, isBeforeDraft } from "@/lib/frenzyDraft";
import type { FrenzyActiveEvent } from "@/types/frenzy";

registerPage({
  id: "frenzy",
  label: "PVM Frenzy",
  description: "PVM Frenzy event dashboard.",
});

export const frenzyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/activities/frenzy",
  component: FrenzyPage,
});

function Playing({ event }: { event: FrenzyActiveEvent }): React.ReactElement {
  const { data: board, isError } = useActiveBoard(true);
  return (
    <>
      {isError && <p className="text-destructive">The event board did not load.</p>}
      {board && <EventTable event={event} tiers={tiersOf(board)} />}
      <EventGraphs event={event} />
      <FrenzySubmissionStats stats={event.submission_stats} />
    </>
  );
}

function FrenzyPage(): React.ReactElement {
  const { data: event } = useActiveEvent();
  const { data: draft } = useFrenzyDraft(event?.id);
  const isPlaying = event ? hasTeamsPlaying(event.signups_open, draft) : false;
  return (
    <FrenzyFrame isEvent>
      {event && isBeforeDraft(draft) && <div className="fz-plain"><FrenzySignupsPanel /></div>}
      {event && (isPlaying ? <Playing event={event} /> : <WholeBoard />)}
      {(isPlaying || !event) && <div className="fz-plain"><FrenzyLeaderboard /></div>}
    </FrenzyFrame>
  );
}
