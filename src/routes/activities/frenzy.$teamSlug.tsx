import { createRoute, useParams } from "@tanstack/react-router";
import { rootRoute } from "../__root";
import { tiersOf } from "@/components/frenzy/board/cards";
import { FrenzyTable } from "@/components/frenzy/board/FrenzyTable";
import { FrenzyFrame } from "@/components/frenzy/pages/FrenzyFrame";
import { FrenzyGoals } from "@/components/frenzy/pages/FrenzyGoals";
import { TeamGraphs } from "@/components/frenzy/pages/FrenzyGraphs";
import { TeamHead } from "@/components/frenzy/pages/TeamHead";
import { FrenzyTeamPlan } from "@/components/frenzy/plan/FrenzyTeamPlan";
import { FrenzyTeamPlanProvider } from "@/components/frenzy/plan/FrenzyTeamPlanContext";
import { FrenzyTeamSubmit } from "@/components/frenzy/submit/FrenzyTeamSubmit";
import { useActiveEvent, useTeamDetail } from "@/hooks/useFrenzy";
import type { FrenzyActiveEvent, FrenzyTeamDetail } from "@/types/frenzy";

export const frenzyTeamRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/activities/frenzy/$teamSlug",
  component: FrenzyTeamPage,
});

function TeamBody({ event, detail }: { event: FrenzyActiveEvent; detail: FrenzyTeamDetail }): React.ReactElement {
  const ownTeam = event.my_signup?.team_id ?? null;
  const sections = (
    <>
      <FrenzyTable tiers={tiersOf(detail.template, detail.progress.item_progress)} hasTeam />
      <FrenzyGoals board={detail.template} detail={detail} />
      <TeamGraphs detail={detail} />
    </>
  );
  return (
    <>
      <TeamHead event={event} detail={detail} />
      {ownTeam !== null && ownTeam === detail.id ? (
        <div className="fz-own">
          <FrenzyTeamSubmit eventId={event.id} teamName={detail.name} board={detail.template}>
            <FrenzyTeamPlanProvider eventId={event.id}>
              <FrenzyTeamPlan board={detail.template} />
              {sections}
            </FrenzyTeamPlanProvider>
          </FrenzyTeamSubmit>
        </div>
      ) : sections}
    </>
  );
}

function Team(): React.ReactElement | null {
  const { teamSlug } = useParams({ from: "/activities/frenzy/$teamSlug" });
  const { data: event } = useActiveEvent();
  const { data: detail, isError } = useTeamDetail(teamSlug);
  if (!event) return null;
  if (isError) return <p className="text-destructive">Failed to load team data.</p>;
  if (!detail) return <p className="text-muted-foreground">Loading team...</p>;
  return <TeamBody key={teamSlug} event={event} detail={detail} />;
}

function FrenzyTeamPage(): React.ReactElement {
  return <FrenzyFrame><Team /></FrenzyFrame>;
}
