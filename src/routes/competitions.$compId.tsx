import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "./__root";
import { CompetitionBoard } from "@/components/competitions/CompetitionBoard";
import { CompetitionActions, CompetitionTitle, PluginSteps } from "@/components/competitions/CompetitionHeader";
import { CompetitionShelves } from "@/components/competitions/CompetitionShelves";
import { Metrics } from "@/components/competitions/Metrics";
import { useCompetitionPage } from "@/components/competitions/useCompetitionPage";
import { TooltipProvider } from "@/components/ui/tooltip";
import { registerPage } from "@/lib/permissions";

registerPage({
  id: "competitions",
  label: "Competitions",
  description: "View multi-metric competition standings and charts.",
});

export const competitionDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/competitions/$compId",
  validateSearch: (search: Record<string, unknown>) => ({
    tab: typeof search.tab === "string" ? search.tab : undefined,
  }),
  component: () => <CompetitionsPage />,
});

export default function CompetitionsPage(): React.ReactElement {
  const { compId } = competitionDetailRoute.useParams();
  const { tab: asked } = competitionDetailRoute.useSearch();
  const page = useCompetitionPage(compId, asked);
  const { selected, tab, note } = page;
  return (
    <TooltipProvider delayDuration={200}>
      <div className="lava-page boards comp">
        <div className="lava-inner pt-6">
          <div className="comp-flow is-once is-side">
            {selected && <div className="next-head"><CompetitionTitle comp={selected} page={page} /><Metrics page={page} /></div>}
            {note && <p className="py-12 text-center text-muted-foreground">{note}</p>}
            {selected && tab && <CompetitionBoard key={`${selected.id} ${tab.label}`} comp={selected} tab={tab} />}
            {selected && <div className="once-foot"><CompetitionActions page={page} /></div>}
            {selected && selected.status !== "finished" && <PluginSteps />}
            <CompetitionShelves page={page} />
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
