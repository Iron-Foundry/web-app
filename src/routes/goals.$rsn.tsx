import { createRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import type { GoalList } from "@/api/goals";
import { membersApi } from "@/api/members";
import { YearSlider } from "@/components/goals/GoalControls";
import { yearSearch } from "@/components/goals/goalLists";
import { GoalLines } from "@/components/goals/GoalLines";
import { GoalsPage, GoalsTitle, shownYear, useClanGoals } from "@/components/goals/GoalsPage";
import { PlayerFigure, Tally } from "@/components/goals/PlayerReader";
import { AreaNote } from "@/components/members/AreaHead";
import { queryKeys } from "@/lib/queryKeys";
import { rootRoute } from "./__root";

export const goalsRsnRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/goals/$token",
  validateSearch: yearSearch,
  component: PlayerGoalsPage,
});

/** A share token. A name is at most 12 characters, so it never has this shape. */
const SHARE_TOKEN = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** The goals of one player, by their name or by the token of a shared link. */
function usePlayerGoals(token: string): { list: GoalList | undefined; isLoading: boolean } {
  const isShared = SHARE_TOKEN.test(token);
  const { lists, hasFailed } = useClanGoals();
  const { data: shared, isLoading } = useQuery({
    queryKey: queryKeys.members.goalsByToken(token),
    queryFn: () => membersApi.getGoalsByToken(token),
    enabled: isShared,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });
  const name = (isShared ? shared?.rsn : token)?.toLowerCase();
  const listed = lists?.find(({ rsn }) => rsn.toLowerCase() === name);
  const list = listed ?? (shared && { ...shared, clan_rank: null, discord_rank: null });
  return { list, isLoading: isLoading || (!lists && !hasFailed) };
}

function PlayerGoalsPage(): React.ReactElement {
  const { token } = goalsRsnRoute.useParams();
  const { year: asked } = goalsRsnRoute.useSearch();
  const navigate = useNavigate();
  const { lists } = useClanGoals();
  const { list, isLoading } = usePlayerGoals(token);
  const { year, years } = shownYear(asked, lists ?? (list ? [list] : []));
  const own = list && { ...list, goals: list.goals.filter((goal) => goal.year === year) };
  return (
    <GoalsPage>
      <p className="ar-back"><Link to="/goals" search={{ year }}>Clan Goals</Link></p>
      {isLoading || !own ? <AreaNote>{isLoading ? "Loading..." : "Goals not found."}</AreaNote> : (
        <>
          <header className="cg-player is-page"><div><GoalsTitle>{own.rsn}</GoalsTitle><p className="mb-role">{year} Goals {own.goals.length > 0 && <Tally list={own} />}</p></div><PlayerFigure list={own} /></header>
          <div className="cg-controls"><YearSlider years={years} year={year} onYear={(next) => void navigate({ to: "/goals/$token", params: { token }, search: { year: next }, replace: true })} /></div>
          {own.goals.length ? <GoalLines goals={own.goals} /> : <AreaNote>No goals for {year}.</AreaNote>}
        </>
      )}
    </GoalsPage>
  );
}
